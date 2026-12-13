// AMU 쪽 RSS를 모아 notices.json으로 저장한다. 브라우저는 CORS 때문에 직접 못 읽어서 GitHub Actions가 매일 돌린다.
// 실행: node tools/fetch-notices.mjs
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export const FEEDS = [
  { src: "AMU 교환학생처", url: "https://erasmus.amu.edu.pl/en/rss" },
  { src: "야기엔카 기숙사", url: "https://zbyszkouam.web.amu.edu.pl/feed/" },
  { src: "AMU 뉴스", url: "https://amu.edu.pl/en/rss" },
];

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
  await writeFile(new URL("../notices.json", import.meta.url), JSON.stringify({ items }, null, 1) + "\n");
  console.log(`notices.json: ${items.length}건`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
