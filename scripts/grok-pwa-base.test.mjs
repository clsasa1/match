import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { grokOgHeadTags, injectGrokPwaHead, withBasePath } from "./grok-pwa-shared.mjs";

const emptyCwd = () => mkdtempSync(join(tmpdir(), "grok-pwa-base-"));
const site = { title: "Абсолютный МЭТЧ", card: "custom", image: "/og.jpg", banner: "/x-banner.jpg" };

test("withBasePath ставит base перед путём от корня", () => {
  assert.equal(withBasePath("/match/", "/og.jpg"), "/match/og.jpg");
  assert.equal(withBasePath("/match", "og.jpg"), "/match/og.jpg");
  assert.equal(withBasePath("/", "/og.jpg"), "/og.jpg");
  assert.equal(withBasePath("", "/og.jpg"), "/og.jpg");
  assert.equal(withBasePath(undefined, "og.jpg"), "/og.jpg");
});

test("og:image и баннер учитывают base приложения", () => {
  const html = grokOgHeadTags({ host: "clsasa.ru", site, cwd: emptyCwd(), basePath: "/match/" }).join("");
  assert.match(html, /property="og:image" content="https:\/\/clsasa\.ru\/match\/og\.jpg"/);
  assert.match(html, /property="x:game:image" content="https:\/\/clsasa\.ru\/match\/x-banner\.jpg"/);
});

test("без base og:image остаётся от корня, как раньше", () => {
  const html = grokOgHeadTags({ host: "clsasa.ru", site, cwd: emptyCwd() }).join("");
  assert.match(html, /property="og:image" content="https:\/\/clsasa\.ru\/og\.jpg"/);
});

test("свои manifest и apple-touch-icon не дублируются заглушками /__grok/", () => {
  const own = '<html><head><link rel="manifest" href="/match/site.webmanifest"><link rel="apple-touch-icon" href="/match/apple-touch-icon.png"><title>x</title></head><body></body></html>';
  const out = injectGrokPwaHead(own, { host: "clsasa.ru", site, cwd: emptyCwd(), basePath: "/match/" });
  assert.doesNotMatch(out, /__grok\/manifest/);
  assert.doesNotMatch(out, /__grok\/icon-180/);
  assert.match(out, /og:image" content="https:\/\/clsasa\.ru\/match\/og\.jpg"/);
});

test("без своих manifest/иконки заглушки по-прежнему добавляются", () => {
  const bare = "<html><head><title>x</title></head><body></body></html>";
  const out = injectGrokPwaHead(bare, { host: "clsasa.ru", site, cwd: emptyCwd() });
  assert.match(out, /rel="manifest" href="\/__grok\/manifest\.webmanifest"/);
  assert.match(out, /rel="apple-touch-icon" href="\/__grok\/icon-180\.png"/);
});
