import games from "@/data/games.json";
import type { Game } from "@/lib/games";
import { Dashboard } from "@/components/dashboard";

export default function Home() {
  return <Dashboard games={games as Game[]} />;
}
