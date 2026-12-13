// 실행: node --test tools/
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFeed } from "./fetch-notices.mjs";

test("RSS item", () => {
  const xml = `<rss><channel><item><title><![CDATA[Przegląd &amp; test]]></title><link>https://a.pl/x</link><pubDate>Wed, 09 Dec 2026 10:48:03 +0000</pubDate></item></channel></rss>`;
  assert.deepEqual(parseFeed(xml), [{ title: "Przegląd & test", link: "https://a.pl/x", date: "2026-12-09" }]);
});

test("Atom entry with href link and space-separated date", () => {
  const xml = `<feed><entry><title>News &#8211; one</title><link href="https://b.pl/y"/><updated>2026-12-01 14:39:27</updated></entry></feed>`;
  assert.deepEqual(parseFeed(xml), [{ title: "News – one", link: "https://b.pl/y", date: "2026-12-01" }]);
});

test("drops items without http link, keeps missing date", () => {
  const xml = `<rss><item><title>a</title><link>javascript:x</link></item><item><title>b</title><link>https://c.pl</link></item></rss>`;
  assert.deepEqual(parseFeed(xml), [{ title: "b", link: "https://c.pl", date: "" }]);
});
