import { test } from "node:test";
import assert from "node:assert/strict";
import { BACKGROUNDS, IRA, SASHA, asset, upcomingAssetUrls } from "./assets.ts";
import { STORY, START_ID } from "./story.ts";

test("титул не тянет все картинки: из старта берём только ближайшие узлы", () => {
  const near = upcomingAssetUrls(STORY, START_ID, 3);
  assert.ok(near.length > 0, "ближайшие узлы должны что-то подгружать");
  assert.ok(near.length < Object.keys(BACKGROUNDS).length, `ожидали меньше всех фонов, получили ${near.length}`);
});

test("все картинки сюжета ссылаются на .webp", () => {
  const all = upcomingAssetUrls(STORY, START_ID, 10_000);
  for (const u of all) assert.match(u, /\.webp$/);
});

test("ветки выбора тоже попадают в прелоад", () => {
  const withChoices = Object.values(STORY).find((n) => (n.choices?.length ?? 0) > 1);
  assert.ok(withChoices, "в сюжете есть узел с выбором");
  const urls = new Set(upcomingAssetUrls(STORY, withChoices!.id, 1));
  for (const c of withChoices!.choices!) {
    const t = STORY[c.next];
    if (t?.bg) assert.ok(urls.has(BACKGROUNDS[t.bg]), `нет фона ветки ${c.next}`);
  }
});

test("asset() склеивает base и путь без двойных слэшей", () => {
  assert.equal(asset("bg/title.webp"), "/bg/title.webp");
  assert.equal(asset("/sprites/ira-smile.webp"), "/sprites/ira-smile.webp");
});

test("все картинки идут через asset(), то есть через base приложения", () => {
  for (const u of [...Object.values(BACKGROUNDS), ...Object.values(IRA), ...Object.values(SASHA)]) {
    assert.match(u, /^\/(bg|sprites)\/[a-z0-9-]+\.webp$/);
  }
});
