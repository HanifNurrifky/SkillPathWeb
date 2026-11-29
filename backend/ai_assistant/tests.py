"""Tes PathAI.

Jalankan:  python manage.py test ai_assistant
(Tanpa PostgreSQL: set DB_ENGINE=sqlite di .env atau di terminal.)
Tidak ada tes yang memanggil API sungguhan; semua panggilan HTTP di-mock.
"""
from unittest import mock

import requests
from django.core.cache import cache
from django.test import SimpleTestCase, override_settings
from rest_framework.test import APITestCase

from accounts.models import User
from courses.models import Course, Lesson, Module
from learning.models import Enrollment

from .fallback import AllProvidersFailed, NoProviderConfigured, chat_with_fallback
from .models import ChatConversation, ChatMessage
from .providers.base import (
    ChatProvider,
    ProviderBadRequest,
    ProviderConfig,
    ProviderConfigError,
    ProviderRateLimited,
    ProviderResponse,
    ProviderUnavailable,
)
from .providers.cooldown import MemoryCooldown
from .providers.openai_compatible import OpenAICompatibleProvider


def fake_response(status=200, json_data=None, headers=None, text=""):
    resp = mock.Mock()
    resp.status_code = status
    resp.headers = headers or {}
    resp.text = text or str(json_data)
    if json_data is None:
        resp.json.side_effect = ValueError("bukan json")
    else:
        resp.json.return_value = json_data
    return resp


def ok_body(text="Halo!"):
    return {"choices": [{"message": {"content": text}}]}


def make_provider(name="gemini", model="m1"):
    return OpenAICompatibleProvider(
        ProviderConfig(name=name, base_url="https://x.test/v1", api_key="k", model=model)
    )


class OpenAICompatibleProviderTests(SimpleTestCase):
    def chat(self, response=None, exc=None):
        with mock.patch("requests.post", return_value=response, side_effect=exc) as post:
            return make_provider().chat([{"role": "user", "content": "hi"}]), post

    def test_sukses(self):
        result, post = self.chat(fake_response(200, ok_body("Jawaban")))
        self.assertEqual(result.text, "Jawaban")
        self.assertEqual((result.provider, result.model), ("gemini", "m1"))
        args, kwargs = post.call_args
        self.assertEqual(args[0], "https://x.test/v1/chat/completions")
        self.assertEqual(kwargs["headers"]["Authorization"], "Bearer k")
        self.assertEqual(kwargs["json"]["model"], "m1")

    def test_429_rate_limited_dengan_retry_after(self):
        with self.assertRaises(ProviderRateLimited) as ctx:
            self.chat(fake_response(429, {}, headers={"Retry-After": "42"}))
        self.assertEqual(ctx.exception.cooldown_seconds, 42)

    def test_retry_after_dibatasi(self):
        with self.assertRaises(ProviderRateLimited) as ctx:
            self.chat(fake_response(429, {}, headers={"Retry-After": "99999"}))
        self.assertEqual(ctx.exception.cooldown_seconds, 300)

    def test_pemetaan_status(self):
        cases = {
            401: ProviderConfigError,
            403: ProviderConfigError,
            404: ProviderConfigError,
            500: ProviderUnavailable,
            503: ProviderUnavailable,
            400: ProviderBadRequest,
            422: ProviderBadRequest,
        }
        for status, expected in cases.items():
            with self.subTest(status=status), self.assertRaises(expected):
                self.chat(fake_response(status, {}))

    def test_timeout_dan_koneksi(self):
        with self.assertRaises(ProviderUnavailable):
            self.chat(exc=requests.Timeout())
        with self.assertRaises(ProviderUnavailable):
            self.chat(exc=requests.ConnectionError())

    def test_error_di_body_http_200_openrouter(self):
        with self.assertRaises(ProviderRateLimited):
            self.chat(fake_response(200, {"error": {"code": 429, "message": "limit"}}))

    def test_respons_rusak_atau_kosong(self):
        for body in ({}, {"choices": []}, ok_body("   "), {"choices": [{"message": {}}]}):
            with self.subTest(body=body), self.assertRaises(ProviderUnavailable):
                self.chat(fake_response(200, body))
        with self.assertRaises(ProviderUnavailable):
            self.chat(fake_response(200, None))


class FakeProvider(ChatProvider):
    def __init__(self, name, error=None):
        super().__init__(ProviderConfig(name, "u", "k", "m"))
        self.error = error
        self.calls = 0

    def chat(self, messages, **kwargs):
        self.calls += 1
        if self.error:
            raise self.error
        return ProviderResponse("dari " + self.config.name, self.config.name, "m")


class FallbackTests(SimpleTestCase):
    msgs = [{"role": "user", "content": "hi"}]

    def test_pindah_ke_provider_berikutnya(self):
        a = FakeProvider("a", ProviderRateLimited("limit"))
        b = FakeProvider("b")
        result = chat_with_fallback(self.msgs, [a, b], cooldown=MemoryCooldown())
        self.assertEqual(result.provider, "b")

    def test_provider_cooldown_dilewati_pada_permintaan_berikutnya(self):
        a = FakeProvider("a", ProviderRateLimited("limit"))
        b = FakeProvider("b")
        cd = MemoryCooldown()
        chat_with_fallback(self.msgs, [a, b], cooldown=cd)
        chat_with_fallback(self.msgs, [a, b], cooldown=cd)
        self.assertEqual(a.calls, 1)  # kedua kalinya di-skip
        self.assertEqual(b.calls, 2)

    def test_semua_cooldown_tetap_dicoba(self):
        a = FakeProvider("a", ProviderUnavailable("down"))
        cd = MemoryCooldown()
        with self.assertRaises(AllProvidersFailed):
            chat_with_fallback(self.msgs, [a], cooldown=cd)
        with self.assertRaises(AllProvidersFailed):
            chat_with_fallback(self.msgs, [a], cooldown=cd)
        self.assertEqual(a.calls, 2)

    def test_semua_gagal(self):
        providers = [FakeProvider("a", ProviderConfigError("key")), FakeProvider("b", ProviderBadRequest("x"))]
        with self.assertRaises(AllProvidersFailed) as ctx:
            chat_with_fallback(self.msgs, providers, cooldown=MemoryCooldown())
        self.assertEqual(len(ctx.exception.attempts), 2)

    def test_tanpa_provider(self):
        with self.assertRaises(NoProviderConfigured):
            chat_with_fallback(self.msgs, [], cooldown=MemoryCooldown())


PROVIDERS = [
    {"name": "gemini", "base_url": "https://x.test/v1", "api_key": "k", "model": "m1"},
    {"name": "groq", "base_url": "https://y.test/v1", "api_key": "k2", "model": "m2"},
]


@override_settings(PATHAI_PROVIDERS=PROVIDERS, PATHAI_SAVE_HISTORY=False)
class ChatApiTests(APITestCase):
    url = "/api/ai/chat/"

    @classmethod
    def setUpTestData(cls):
        cls.course = Course.objects.create(title="Dasar Python", status=Course.Status.PUBLISHED)
        module = Module.objects.create(course=cls.course, title="Variabel", order=1)
        cls.lesson = Lesson.objects.create(
            module=module, title="Tipe Data", content="## Tipe Data\nint, str, float.", order=1
        )
        cls.student = User.objects.create_user("siswa", "s@x.test", "pw12345!")
        cls.outsider = User.objects.create_user("luar", "l@x.test", "pw12345!")
        cls.admin = User.objects.create_user("adm", "a@x.test", "pw12345!", role=User.Role.ADMIN)
        Enrollment.objects.create(user=cls.student, course=cls.course)

    def setUp(self):
        cache.clear()  # reset throttle dan cooldown antar tes
        self.client.force_authenticate(self.student)

    def ask(self, message="Apa itu int?", **extra):
        return self.client.post(
            self.url, {"lesson_id": self.lesson.id, "message": message, **extra}, format="json"
        )

    def patch_post(self, *responses):
        return mock.patch("requests.post", side_effect=list(responses))

    def test_butuh_login(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.ask().status_code, 401)

    def test_sukses_dan_materi_masuk_prompt(self):
        with self.patch_post(fake_response(200, ok_body("int adalah bilangan bulat."))) as post:
            res = self.ask()
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["answer"], "int adalah bilangan bulat.")
        self.assertEqual(res.data["provider"], "gemini")
        self.assertIsNone(res.data["conversation_id"])
        sent = post.call_args.kwargs["json"]["messages"]
        self.assertEqual(sent[0]["role"], "system")
        self.assertIn("int, str, float.", sent[0]["content"])  # materi dari DB
        self.assertEqual(sent[-1], {"role": "user", "content": "Apa itu int?"})
        self.assertEqual(ChatMessage.objects.count(), 0)  # tidak menyimpan

    def test_fallback_saat_limit(self):
        with self.patch_post(fake_response(429, {}), fake_response(200, ok_body("dari groq"))):
            res = self.ask()
        self.assertEqual(res.status_code, 200)
        self.assertEqual((res.data["provider"], res.data["answer"]), ("groq", "dari groq"))

    def test_semua_provider_gagal_503(self):
        with self.patch_post(fake_response(429, {}), fake_response(500, {})):
            res = self.ask()
        self.assertEqual(res.status_code, 503)

    @override_settings(PATHAI_PROVIDERS=[])
    def test_belum_dikonfigurasi_503(self):
        self.assertEqual(self.ask().status_code, 503)

    def test_peserta_belum_enroll_ditolak(self):
        self.client.force_authenticate(self.outsider)
        with self.patch_post() as post:
            res = self.ask()
        self.assertEqual(res.status_code, 404)
        post.assert_not_called()  # kuota API tidak terbuang

    def test_kursus_draft_ditolak_untuk_peserta_tapi_boleh_admin(self):
        Course.objects.filter(pk=self.course.pk).update(status=Course.Status.DRAFT)
        self.assertEqual(self.ask().status_code, 404)
        self.client.force_authenticate(self.admin)
        with self.patch_post(fake_response(200, ok_body())):
            self.assertEqual(self.ask().status_code, 200)

    def test_validasi_input(self):
        self.assertEqual(self.ask("").status_code, 400)
        self.assertEqual(self.ask("x" * 1001).status_code, 400)
        res = self.client.post(self.url, {"message": "halo"}, format="json")
        self.assertEqual(res.status_code, 400)  # lesson_id wajib
        self.assertEqual(self.ask(history=[{"role": "system", "content": "x"}]).status_code, 400)

    def test_riwayat_dari_frontend_saat_tidak_menyimpan(self):
        hist = [{"role": "user", "content": "q1"}, {"role": "assistant", "content": "a1"}]
        with self.patch_post(fake_response(200, ok_body())) as post:
            self.ask(history=hist)
        sent = post.call_args.kwargs["json"]["messages"]
        self.assertEqual([m["role"] for m in sent], ["system", "user", "assistant", "user"])

    @override_settings(PATHAI_SAVE_HISTORY=True)
    def test_simpan_riwayat_dan_lanjut_percakapan(self):
        with self.patch_post(fake_response(200, ok_body("jawab 1"))):
            res1 = self.ask("Pertanyaan 1")
        cid = res1.data["conversation_id"]
        self.assertIsNotNone(cid)
        ai_msg = ChatMessage.objects.get(sender="ai")
        self.assertEqual((ai_msg.provider, ai_msg.model), ("gemini", "m1"))

        with self.patch_post(fake_response(200, ok_body("jawab 2"))) as post:
            res2 = self.ask("Pertanyaan 2", conversation_id=cid)
        self.assertEqual(res2.data["conversation_id"], cid)
        sent = post.call_args.kwargs["json"]["messages"]
        self.assertEqual(
            [m["content"] for m in sent[1:]], ["Pertanyaan 1", "jawab 1", "Pertanyaan 2"]
        )
        self.assertEqual(ChatMessage.objects.filter(conversation_id=cid).count(), 4)

        detail = self.client.get(f"/api/ai/conversations/{cid}/")
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(len(detail.data["messages"]), 4)
        listing = self.client.get(f"/api/ai/conversations/?lesson_id={self.lesson.id}")
        self.assertEqual(len(listing.data), 1)

    @override_settings(PATHAI_SAVE_HISTORY=True)
    def test_gagal_tidak_menyimpan_pesan(self):
        with self.patch_post(fake_response(500, {}), fake_response(500, {})):
            self.assertEqual(self.ask().status_code, 503)
        self.assertEqual(ChatMessage.objects.count(), 0)
        self.assertEqual(ChatConversation.objects.count(), 0)

    @override_settings(PATHAI_SAVE_HISTORY=True)
    def test_percakapan_orang_lain_tidak_bisa_dipakai(self):
        conv = ChatConversation.objects.create(user=self.outsider, lesson=self.lesson)
        self.assertEqual(self.ask(conversation_id=conv.id).status_code, 404)
        self.assertEqual(self.client.get(f"/api/ai/conversations/{conv.id}/").status_code, 404)

    def test_throttle(self):
        from .throttles import PathAIThrottle

        with mock.patch.object(
            PathAIThrottle, "THROTTLE_RATES", {"pathai": "2/minute"}
        ), self.patch_post(*[fake_response(200, ok_body())] * 5):
            codes = [self.ask().status_code for _ in range(3)]
        self.assertEqual(codes, [200, 200, 429])

    def test_status_provider_hanya_admin(self):
        self.assertEqual(self.client.get("/api/ai/providers/").status_code, 403)
        self.client.force_authenticate(self.admin)
        res = self.client.get("/api/ai/providers/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual([p["provider"] for p in res.data], ["gemini", "groq"])
        self.assertNotIn("api_key", res.data[0])
