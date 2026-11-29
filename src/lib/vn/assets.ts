import type { BackgroundId, IraExpr, SashaExpr, StoryNode } from "./types";

export const BACKGROUNDS: Record<BackgroundId, string> = {
  title: "/bg/title.webp",
  street: "/bg/street.webp",
  cafe: "/bg/cafe.webp",
  "cafe-brick": "/bg/cafe-brick.webp",
  park: "/bg/park.webp",
  castle: "/bg/castle.webp",
  car: "/bg/car.webp",
  wheat: "/bg/wheat.webp",
  palace: "/bg/palace.webp",
  river: "/bg/river.webp",
  gate: "/bg/gate.webp",
  bison: "/bg/bison.webp",
  red: "/bg/red.webp",
  sunset: "/bg/sunset.webp",
  "cg-cafe": "/bg/cg-cafe.webp",
  "cg-car": "/bg/cg-car.webp",
  night: "/bg/night.webp",
  rental: "/bg/rental.webp",
  home: "/bg/home.webp",
  kitchen: "/bg/kitchen.webp",
  relatives: "/bg/relatives.webp",
  future: "/bg/future.webp",
  drive: "/bg/drive.webp",
  tesla: "/bg/tesla.webp",
  "cg-alf": "/bg/cg-alf.webp",
  novoselye: "/bg/novoselye.webp",
};

export const IRA: Record<IraExpr, string> = {
  smile: "/sprites/ira-smile.webp",
  laugh: "/sprites/ira-laugh.webp",
  thoughtful: "/sprites/ira-thoughtful.webp",
  shy: "/sprites/ira-shy.webp",
  tender: "/sprites/ira-tender.webp",
  surprise: "/sprites/ira-surprise.webp",
};

export const SASHA: Record<SashaExpr, string> = {
  smile: "/sprites/sasha-smile.webp",
  awkward: "/sprites/sasha-awkward.webp",
  laugh: "/sprites/sasha-laugh.webp",
  warm: "/sprites/sasha-warm.webp",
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
