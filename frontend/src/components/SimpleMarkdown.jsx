import "./SimpleMarkdown.css";

// Penampil Markdown sederhana tanpa dependensi: judul, daftar, kode, tebal, miring.
// Teks dirender sebagai elemen React (bukan HTML mentah), jadi aman dari injeksi.

function renderInline(text, keyPrefix) {
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g;
  const nodes = [];
  let last = 0;
  let match;
  let index = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    const key = `${keyPrefix}-${index++}`;

    if (token.startsWith("**")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`")) {
      nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    } else {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    last = match.index + token.length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

const HEADING = /^(#{1,4})\s+(.*)$/;
const BULLET = /^\s*[-*]\s+(.*)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/;

export default function SimpleMarkdown({ text }) {
  const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const key = `b${blocks.length}`;

    if (line.trim() === "") {
      i += 1;
    } else if (line.trim().startsWith("```")) {
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1; // lewati penutup ```
      blocks.push(
        <pre key={key}>
          <code>{code.join("\n")}</code>
        </pre>
      );
    } else if (HEADING.test(line)) {
      const [, hashes, content] = HEADING.exec(line);
      const Tag = `h${Math.min(hashes.length + 2, 6)}`;
      blocks.push(<Tag key={key}>{renderInline(content, key)}</Tag>);
      i += 1;
    } else if (BULLET.test(line) || NUMBERED.test(line)) {
      const ordered = NUMBERED.test(line) && !BULLET.test(line);
      const matcher = ordered ? NUMBERED : BULLET;
      const items = [];
      while (i < lines.length && matcher.test(lines[i])) {
        items.push(matcher.exec(lines[i])[1]);
        i += 1;
      }
      const List = ordered ? "ol" : "ul";
      blocks.push(
        <List key={key}>
          {items.map((item, n) => (
            <li key={`${key}-${n}`}>{renderInline(item, `${key}-${n}`)}</li>
          ))}
        </List>
      );
    } else {
      const paragraph = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !lines[i].trim().startsWith("```") &&
        !HEADING.test(lines[i]) &&
        !BULLET.test(lines[i]) &&
        !NUMBERED.test(lines[i])
      ) {
        paragraph.push(lines[i]);
        i += 1;
      }
      blocks.push(<p key={key}>{renderInline(paragraph.join(" "), key)}</p>);
    }
  }

  return <div className="simple-markdown">{blocks}</div>;
}
