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
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 450))}&langpair=${lang}|ko`;
  return pickTranslation(await (await fetch(url)).json());
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const clean = (s = "") => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/<[^>]+>/g, "")
  .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(parseInt(e.slice(e[1] === "x" ? 2 : 1), e[1] === "x" ? 16 : 10)) : ENT[e] ?? m)
  .trim();
const tag = (xml, name) => xml.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1];

// RSS(<item>)와 Atom(<entry>) 둘 다 읽는다
export function parseFeed(xml) {
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) || [];
  return blocks.map((b) => {
    const link = clean(tag(b, "link")) || b.match(/<link\b[^>]*href="([^"]+)"/i)?.[1] || "";
    const raw = clean(tag(b, "pubDate") || tag(b, "updated") || tag(b, "published") || tag(b, "dc:date"));
    const d = raw ? new Date(raw.replace(/^(\d{4}-\d\d-\d\d) (\d)/, "$1T$2")) : null;
    return { title: clean(tag(b, "title")), link: clean(link), date: d && !isNaN(d) ? d.toISOString().slice(0, 10) : "" };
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

  // 전에 번역해 둔 제목은 다시 쓰고, 새 글만 번역한다
  const file = new URL("../notices.json", import.meta.url);
  const old = await readFile(file, "utf8").then((s) => JSON.parse(s).items, () => []);
  const done = new Map(old.filter((o) => o.ko).map((o) => [o.link + o.title, o.ko]));
  for (const i of items) {
    i.ko = done.get(i.link + i.title) || "";
    if (i.ko) continue;
    const lang = FEEDS.find((f) => f.src === i.src).lang;
    try { i.ko = await translate(i.title, lang); } catch (e) { console.error(`번역 실패: ${e.message}`); }
    if (!i.ko) break; // 한도 초과면 나머지는 내일
  }
  await writeFile(file, JSON.stringify({ items }, null, 1) + "\n");
  console.log(`notices.json: ${items.length}건`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
