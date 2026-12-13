// 실행: node --test tools/fetch-notices.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFeed, pickTranslation, excerpt } from "./fetch-notices.mjs";

test("MyMemory: ok, quota warning, error", () => {
  assert.equal(pickTranslation({ responseStatus: 200, responseData: { translatedText: "화재 경보 점검 &amp; 안내" } }), "화재 경보 점검 & 안내");
  assert.equal(pickTranslation({ responseStatus: 200, responseData: { translatedText: "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY" } }), "");
  assert.equal(pickTranslation({ responseStatus: 429, responseData: { translatedText: "x" } }), "");
  assert.equal(pickTranslation(null), "");
});

test("RSS item with escaped HTML description", () => {
  const xml = `<rss><channel><item><title><![CDATA[Przegląd &amp; test]]></title><link>https://a.pl/x</link><pubDate>Wed, 09 Dec 2026 10:48:03 +0000</pubDate>
    <description>&lt;p&gt;Siłownia zamknięta.&lt;/p&gt;&lt;p&gt;Przepraszamy.&lt;/p&gt; [&#8230;]</description></item></channel></rss>`;
  assert.deepEqual(parseFeed(xml), [{ title: "Przegląd & test", link: "https://a.pl/x", date: "2026-12-09", body: "Siłownia zamknięta. Przepraszamy." }]);
});

test("Atom entry with href link and space-separated date", () => {
  const xml = `<feed><entry><title>News &#8211; one</title><link href="https://b.pl/y"/><updated>2026-12-01 14:39:27</updated><summary>Short.</summary></entry></feed>`;
  assert.deepEqual(parseFeed(xml), [{ title: "News – one", link: "https://b.pl/y", date: "2026-12-01", body: "Short." }]);
});

test("drops items without http link, keeps missing date and body", () => {
  const xml = `<rss><item><title>a</title><link>javascript:x</link></item><item><title>b</title><link>https://c.pl</link></item></rss>`;
  assert.deepEqual(parseFeed(xml), [{ title: "b", link: "https://c.pl", date: "", body: "" }]);
});

test("excerpt cuts at a word and stays under the API limit", () => {
  const long = "słowo ".repeat(200);
  const e = excerpt(long);
  assert.ok(e.length <= 401 && e.endsWith("…") && !e.includes("słow…"));
  assert.equal(excerpt("Krótko. The post Krótko appeared first on Site."), "Krótko.");
});
