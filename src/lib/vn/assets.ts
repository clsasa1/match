import type { BackgroundId, IraExpr, SashaExpr, StoryNode } from "./types";

/** Префикс приложения: "/match/" на clsasa.ru, "/" в dev и в node-тестах (там нет import.meta.env). */
const BASE: string = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";

/** Путь к файлу из public/ с учётом base, чтобы картинки грузились из /match/, а не из корня сайта. */
export function asset(path: string): string {
  return (BASE.endsWith("/") ? BASE : BASE + "/") + path.replace(/^\/+/, "");
}

export const BACKGROUNDS: Record<BackgroundId, string> = {
  title: asset("bg/title.webp"),
  street: asset("bg/street.webp"),
  cafe: asset("bg/cafe.webp"),
  "cafe-brick": asset("bg/cafe-brick.webp"),
  park: asset("bg/park.webp"),
  castle: asset("bg/castle.webp"),
  car: asset("bg/car.webp"),
  wheat: asset("bg/wheat.webp"),
  palace: asset("bg/palace.webp"),
  river: asset("bg/river.webp"),
  gate: asset("bg/gate.webp"),
  bison: asset("bg/bison.webp"),
  red: asset("bg/red.webp"),
  sunset: asset("bg/sunset.webp"),
  "cg-cafe": asset("bg/cg-cafe.webp"),
  "cg-car": asset("bg/cg-car.webp"),
  night: asset("bg/night.webp"),
  rental: asset("bg/rental.webp"),
  home: asset("bg/home.webp"),
  kitchen: asset("bg/kitchen.webp"),
  relatives: asset("bg/relatives.webp"),
  future: asset("bg/future.webp"),
  drive: asset("bg/drive.webp"),
  tesla: asset("bg/tesla.webp"),
  "cg-alf": asset("bg/cg-alf.webp"),
  novoselye: asset("bg/novoselye.webp"),
};

/**
 * Титульный фон на весь экран через object-cover. Ширина кадра после cover это
 * max(100vw, 100vh * 16/9): на телефоне 390×844 это ≈1501px, а не 390, поэтому sizes
 * считает её, а не ширину вьюпорта.
 */
export const TITLE_SIZES = "max(100vw, calc(100vh * 16 / 9))";
export const TITLE_SRCSET = {
  avif: `${asset("bg/title-1200.avif")} 1200w, ${asset("bg/title-1600.avif")} 1600w`,
  webp: `${asset("bg/title-1200.webp")} 1200w, ${asset("bg/title-1600.webp")} 1600w`,
};
export const TITLE_FALLBACK = asset("bg/title-1600.webp");

export const IRA: Record<IraExpr, string> = {
  smile: asset("sprites/ira-smile.webp"),
  laugh: asset("sprites/ira-laugh.webp"),
  thoughtful: asset("sprites/ira-thoughtful.webp"),
  shy: asset("sprites/ira-shy.webp"),
  tender: asset("sprites/ira-tender.webp"),
  surprise: asset("sprites/ira-surprise.webp"),
};

export const SASHA: Record<SashaExpr, string> = {
  smile: asset("sprites/sasha-smile.webp"),
  awkward: asset("sprites/sasha-awkward.webp"),
  laugh: asset("sprites/sasha-laugh.webp"),
  warm: asset("sprites/sasha-warm.webp"),
};

export const SPEAKER_NAME: Record<string, string> = {
  ira: "Ира",
  sasha: "Саша",
  n: "",
};

export function allAssetUrls(): string[] {
  return [
    ...Object.values(BACKGROUNDS),
    ...Object.values(IRA),
    ...Object.values(SASHA),
  ];
}

/** Картинки узлов, достижимых из nodeId не дальше чем за depth переходов (next и все choices). */
export function upcomingAssetUrls(story: Record<string, StoryNode>, nodeId: string, depth = 12): string[] {
  const urls = new Set<string>();
  const seen = new Set<string>();
  let frontier = [nodeId];
  for (let d = 0; d <= depth && frontier.length; d++) {
    const nextFrontier: string[] = [];
    for (const id of frontier) {
      const node = story[id];
      if (!node || seen.has(id)) continue;
      seen.add(id);
      if (node.bg) urls.add(BACKGROUNDS[node.bg]);
      if (node.cg) urls.add(BACKGROUNDS[node.cg]);
      if (node.ira) urls.add(IRA[node.ira]);
      if (node.sasha) urls.add(SASHA[node.sasha]);
      if (node.next) nextFrontier.push(node.next);
      for (const c of node.choices ?? []) nextFrontier.push(c.next);
    }
    frontier = nextFrontier;
  }
  return [...urls];
}

const requested = new Set<string>();

/** Фоновая подгрузка картинок; каждый URL запрашивается один раз. */
export function preloadAssets(urls: string[]): Promise<void> {
  const fresh = urls.filter((u) => !requested.has(u));
  fresh.forEach((u) => requested.add(u));
  return Promise.all(
    fresh.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = src;
        }),
    ),
  ).then(() => undefined);
}
