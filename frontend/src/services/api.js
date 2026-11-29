// Satu tempat untuk semua pemanggilan ke REST API backend.
// Komponen lain tidak perlu tahu URL atau cara mengirim token.

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
const TOKEN_KEY = "skillpath_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Menambahkan header token dan mengubah error menjadi pesan yang bisa ditampilkan.
async function request(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) {
    headers.Authorization = `Token ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(extractMessage(data) || `Permintaan gagal (${response.status})`);
  }
  return data;
}

// Django REST Framework bisa mengirim pesan dalam bentuk {detail: "..."} atau {field: ["..."]}.
function extractMessage(data) {
  if (data.detail) return data.detail;
  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const value = data[firstKey];
    return Array.isArray(value) ? `${firstKey}: ${value[0]}` : String(value);
  }
  return null;
}

export const authApi = {
  register: (payload) => request("/auth/register/", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login/", { method: "POST", body: payload }),
  logout: () => request("/auth/logout/", { method: "POST" }),
  me: () => request("/auth/me/"),
};

export const adminCoursesApi = {
  list: () => request("/admin/courses/"),
  get: (id) => request(`/admin/courses/${id}/`),
  create: (course) =>
    request("/admin/courses/", { method: "POST", body: course }),
  update: (id, changes) =>
    request(`/admin/courses/${id}/`, { method: "PATCH", body: changes }),
};

export const adminCourseContentApi = {
  saveModule: (courseId, moduleId, body) => {
    const base = `/admin/courses/${courseId}/modules/`;
    return moduleId === null
      ? request(base, { method: "POST", body })
      : request(`${base}${moduleId}/`, { method: "PATCH", body });
  },

  saveLesson: (moduleId, lessonId, body) => {
    const base = `/admin/modules/${moduleId}/lessons/`;
    return lessonId === null
      ? request(base, { method: "POST", body })
      : request(`${base}${lessonId}/`, { method: "PATCH", body });
  },
};

export const adminQuizApi = {
  list: (lessonId) => request(`/admin/lessons/${lessonId}/quizzes/`),
  create: (path, body) => request(path, { method: "POST", body }),
  update: (path, id, body) =>
    request(`${path}${id}/`, { method: "PATCH", body }),
  remove: (path, id) => request(`${path}${id}/`, { method: "DELETE" }),
};

// Katalog publik dan pendaftaran kursus oleh peserta.
export const catalogApi = {
  list: () => request("/courses/"),
  enroll: (courseId) =>
    request(`/courses/${courseId}/enroll/`, { method: "POST" }),
};

// Data belajar milik peserta yang sedang login.
export const studentApi = {
  enrollments: () => request("/me/enrollments/"),
  course: (courseId) => request(`/me/courses/${courseId}/`),
  lesson: (lessonId) => request(`/lessons/${lessonId}/`),
  completeLesson: (lessonId) =>
    request(`/lessons/${lessonId}/completion/`, {
      method: "PUT",
      body: { is_completed: true },
    }),
  quiz: (quizId) => request(`/quizzes/${quizId}/`),
  submitQuiz: (quizId, answers) =>
    request(`/quizzes/${quizId}/attempts/`, { method: "POST", body: { answers } }),
  attempts: () => request("/me/attempts/"),
};

// PathAI. Kunci API provider hanya ada di backend.
export const aiApi = {
  chat: (payload) => request("/ai/chat/", { method: "POST", body: payload }),
  conversations: () => request("/ai/conversations/"),
  conversation: (id) => request(`/ai/conversations/${id}/`),
};
