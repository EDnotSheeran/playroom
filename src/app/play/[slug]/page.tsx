import { notFound } from "next/navigation";

import games from "@/data/games.json";
import type { Game } from "@/lib/games";
import { withBasePath } from "@/lib/site-config";
import { GamePlayer } from "./game-player";

const gameCatalog = games as Game[];

export const dynamicParams = false;

export function generateStaticParams() {
  if (gameCatalog.length === 0) {
    return [{ slug: "__empty-catalog__" }];
  }

  return gameCatalog.map((game) => ({ slug: game.slug }));
}

export default async function PlayGamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = gameCatalog.find((item) => item.slug === slug);

  if (!game) {
    notFound();
  }

  return (
    <GamePlayer
      title={game.title}
      gameUrl={withBasePath(game.entryPoint)}
      iconUrl={game.icon ? withBasePath(game.icon) : null}
    />
  );
}
