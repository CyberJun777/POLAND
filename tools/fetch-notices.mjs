// AMU 쪽 RSS를 모아 notices.json으로 저장한다. 브라우저는 CORS 때문에 직접 못 읽어서 GitHub Actions가 매일 돌린다.
// 실행: node tools/fetch-notices.mjs
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export const FEEDS = [
  { src: "AMU 교환학생처", url: "https://erasmus.amu.edu.pl/en/rss", lang: "en" },
  { src: "야기엔카 기숙사", url: "https://zbyszkouam.web.amu.edu.pl/feed/", lang: "pl" },
  { src: "AMU 뉴스", url: "https://amu.edu.pl/en/rss", lang: "en" },
];

// MyMemory 무료 번역(키 없음). 한도를 넘으면 200과 함께 경고문을 돌려주므로 그것도 실패로 본다.
// shortcut: 익명 한도는 하루 수천 자, 공지가 많아지면 DeepL/Gemini로 바꿀 것
export function pickTranslation(json) {
  const t = json?.responseData?.translatedText;
  if (Number(json?.responseStatus) !== 200 || !t || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(t)) return "";
  return clean(t);
}
async function translate(text, lang) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 480))}&langpair=${lang}|ko`;
  return pickTranslation(await (await fetch(url)).json());
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const clean = (s = "") => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">") // 본문 HTML이 이스케이프돼 오는 피드도 있음
  .replace(/<[^>]+>/g, " ")
  .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(parseInt(e.slice(e[1] === "x" ? 2 : 1), e[1] === "x" ? 16 : 10)) : ENT[e] ?? m)
  .replace(/\s+/g, " ")
  .trim();
const tag = (xml, name) => xml.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1];

// 본문 앞부분만: MyMemory는 한 번에 500바이트 남짓까지 받는다
export function excerpt(text, max = 400) {
  const t = text.replace(/The post .* appeared first on .*$/i, "").replace(/\s*\[(…|\.\.\.)\]\s*$/, "").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : max) + "…";
}

// RSS(<item>)와 Atom(<entry>) 둘 다 읽는다
export function parseFeed(xml) {
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) || [];
  return blocks.map((b) => {
    const link = clean(tag(b, "link")) || b.match(/<link\b[^>]*href="([^"]+)"/i)?.[1] || "";
    const raw = clean(tag(b, "pubDate") || tag(b, "updated") || tag(b, "published") || tag(b, "dc:date"));
    const d = raw ? new Date(raw.replace(/^(\d{4}-\d\d-\d\d) (\d)/, "$1T$2")) : null;
    const body = excerpt(clean(tag(b, "content:encoded") || tag(b, "description") || tag(b, "summary") || tag(b, "content")));
    return { title: clean(tag(b, "title")), link: clean(link), date: d && !isNaN(d) ? d.toISOString().slice(0, 10) : "", body };
  }).filter((i) => i.title && /^https?:\/\//.test(i.link));
}

async function main() {
  const items = [];
  for (const f of FEEDS) {
    try {
      const res = await fetch(f.url, { headers: { "user-agent": "poznan-guide-notices" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      items.push(...parseFeed(await res.text()).slice(0, 15).map((i) => ({ src: f.src, ...i })));
    } catch (e) {
      console.error(`${f.src}: ${e.message}`); // 한 곳이 죽어도 나머지는 저장
    }
  }
  if (!items.length) throw new Error("모든 피드 실패: notices.json을 덮어쓰지 않음");
  items.sort((a, b) => b.date.localeCompare(a.date));

  // 전에 번역해 둔 것은 다시 쓰고, 새 글만 번역한다 (최신 글부터)
  const file = new URL("../notices.json", import.meta.url);
  const old = await readFile(file, "utf8").then((s) => JSON.parse(s).items, () => []);
  const prev = new Map(old.map((o) => [o.link + o.title, o]));
  let quotaLeft = true;
  for (const i of items) {
    const p = prev.get(i.link + i.title);
    i.ko = p?.ko || "";
    i.koBody = p?.body === i.body ? p?.koBody || "" : "";
    const lang = FEEDS.find((f) => f.src === i.src).lang;
    for (const [from, to] of [["title", "ko"], ["body", "koBody"]]) {
      if (!quotaLeft || i[to] || !i[from]) continue;
      try { i[to] = await translate(i[from], lang); } catch (e) { console.error(`번역 실패: ${e.message}`); }
      if (!i[to]) quotaLeft = false; // 한도 초과면 나머지는 내일
    }
  }
  console.log(`번역: 제목 ${items.filter((i) => i.ko).length}, 본문 ${items.filter((i) => i.koBody).length} / ${items.length}`);
  await writeFile(file, JSON.stringify({ items }, null, 1) + "\n");
  console.log(`notices.json: ${items.length}건`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
