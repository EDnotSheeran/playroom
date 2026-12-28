"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  Gamepad2,
  Heart,
  LayoutGrid,
  LockKeyhole,
  Moon,
  Search,
  Share2,
  Settings2,
  Sparkles,
  Sun,
  Trophy,
  Play,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { Game } from "@/lib/games";
import { withBasePath } from "@/lib/site-config";

const profileUrl = "https://github.com/EDnotSheeran";
const avatarUrl = "https://avatars.githubusercontent.com/u/55529750?v=4";
const FAVORITES_KEY = "playroom:favorites";
const PREFERENCES_KEY = "playroom:preferences";

const navigation = [
  { label: "Discover", icon: Compass },
  { label: "My library", icon: LayoutGrid },
  { label: "Favorites", icon: Heart },
  { label: "Achievements", icon: Trophy },
] as const;

type NavigationItem = (typeof navigation)[number]["label"];
type Achievement = {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  unlocked: boolean;
  unlockedAt: string | null;
  gameSlug: string;
  gameTitle: string;
};

type DashboardProps = {
  games: Game[];
  version: string;
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function readAchievements(games: Game[]): Achievement[] {
  return games.flatMap((game) => {
    const data = readJson<{
      schemaVersion?: number;
      gameSlug?: string;
      achievements?: Omit<Achievement, "gameSlug" | "gameTitle">[];
    } | null>(`playroom:game:${game.slug}:achievements`, null);

    const records = data &&
      data.schemaVersion === 1 &&
      data.gameSlug === game.slug &&
      Array.isArray(data.achievements)
      ? data.achievements
      : (game.achievements ?? []).map((definition) => ({
          ...definition,
          progress: 0,
          unlocked: false,
          unlockedAt: null,
        }));

    return records.map((achievement) => ({
      ...achievement,
      progress: Math.max(0, Math.min(achievement.target || 0, achievement.progress || 0)),
      gameSlug: game.slug,
      gameTitle: game.title,
    }));
  });
}

export function Dashboard({ games, version }: DashboardProps) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeItem, setActiveItem] = useState<NavigationItem>("Discover");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    const preferences = readJson<{ theme?: "dark" | "light" }>(PREFERENCES_KEY, {});
    const savedTheme = preferences.theme ?? window.localStorage.getItem("games-theme");
    const nextTheme = savedTheme === "light" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");

    const refreshLocalData = () => {
      const storedFavorites = readJson<unknown>(FAVORITES_KEY, []);
      setFavorites(
        Array.isArray(storedFavorites)
          ? storedFavorites.filter((slug): slug is string => typeof slug === "string")
          : [],
      );
      setAchievements(readAchievements(games));
    };

    refreshLocalData();
    window.addEventListener("storage", refreshLocalData);
    return () => window.removeEventListener("storage", refreshLocalData);
  }, [games]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    const preferences = readJson<Record<string, unknown>>(PREFERENCES_KEY, {});
    window.localStorage.setItem(
      PREFERENCES_KEY,
      JSON.stringify({ ...preferences, theme: nextTheme }),
    );
  };

  const toggleFavorite = (slug: string) => {
    const nextFavorites = favorites.includes(slug)
      ? favorites.filter((item) => item !== slug)
      : [...favorites, slug];
    setFavorites(nextFavorites);
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(nextFavorites));
  };

  const searchedGames = useMemo(
    () =>
      games.filter((game) =>
        game.title.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [games, search],
  );

  const visibleGames = useMemo(() => {
    if (activeItem === "Favorites") {
      return searchedGames.filter((game) => favorites.includes(game.slug));
    }
    return searchedGames;
  }, [activeItem, favorites, searchedGames]);

  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length;
  const totalCount = achievements.length;

  return (
    <div className="min-h-svh bg-background text-foreground">
      <div className="mx-auto flex min-h-svh w-full max-w-[1600px]">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 lg:flex xl:w-64 xl:px-5 xl:py-7">
          <Link href="/" className="mb-14 flex items-center gap-3 px-2" aria-label="Playroom home">
            <img src={withBasePath("/icon.svg")} alt="" className="size-9 rounded-xl" />
            <span className="font-heading text-[19px] font-bold tracking-[-0.07em]">
              PLAY<span className="text-primary">ROOM</span>
            </span>
            <Badge variant="outline" className="ml-auto border-sidebar-border px-1.5 font-mono text-[9px] text-muted-foreground">
              v{version}
            </Badge>
          </Link>

          <div className="mb-3 px-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground">YOUR SPACE</div>
          <nav className="flex flex-col gap-1" aria-label="Main navigation">
            {navigation.map(({ label, icon: Icon }) => (
              <Button
                key={label}
                variant="ghost"
                aria-current={activeItem === label ? "page" : undefined}
                className={`h-11 justify-start gap-3 rounded-lg px-3 text-[13px] ${activeItem === label ? "bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent" : "text-muted-foreground"}`}
                onClick={() => { setActiveItem(label); setSearch(""); }}
              >
                <Icon className={`size-[17px] ${activeItem === label ? "text-primary" : ""}`} />
                {label}
                {label === "Favorites" && favorites.length > 0 && (
                  <span className="ml-auto font-mono text-[10px] text-muted-foreground">{favorites.length}</span>
                )}
                {label === "Achievements" && unlockedCount > 0 && (
                  <span className="ml-auto font-mono text-[10px] text-primary">{unlockedCount}</span>
                )}
              </Button>
            ))}
          </nav>

          <div className="mt-auto">
            <Separator className="mb-5 bg-sidebar-border" />
            <div className="mb-3 px-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground">PREFERENCES</div>
            <Button variant="ghost" onClick={toggleTheme} className="h-11 w-full justify-start gap-3 rounded-lg px-3 text-[13px] text-muted-foreground">
              {theme === "dark" ? <Sun className="size-[17px]" /> : <Moon className="size-[17px]" />}
              {theme === "dark" ? "Light appearance" : "Dark appearance"}
            </Button>
            <a href={profileUrl} target="_blank" rel="noreferrer" className="mt-5 flex items-center gap-3 rounded-xl border border-sidebar-border bg-card/60 p-3 transition-colors hover:bg-accent">
              <Avatar className="size-9"><AvatarImage src={avatarUrl} alt="EDnotSheeran" /><AvatarFallback>ED</AvatarFallback></Avatar>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold">EDnotSheeran</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">GitHub profile</span>
              </span>
              <ArrowUpRight className="size-4 text-muted-foreground" />
            </a>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-background/90 px-4 backdrop-blur-xl sm:h-[72px] sm:px-6 lg:px-8 xl:px-10">
            <Link href="/" className="flex shrink-0 items-center gap-2 lg:hidden" aria-label="Playroom home">
              <img src={withBasePath("/icon.svg")} alt="" className="size-8 rounded-lg" />
              <span className="font-heading text-base font-bold tracking-[-0.07em]">PLAY<span className="text-primary">ROOM</span></span>
            </Link>
            <div className="hidden font-mono text-[10px] tracking-[0.13em] text-muted-foreground lg:block">
              YOUR ARCADE <span className="mx-2 text-border">/</span><span className="text-foreground">{activeItem.toUpperCase()}</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="relative hidden w-[230px] sm:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search games..." aria-label="Search games" className="h-9 border-border bg-card pl-9 text-xs placeholder:text-muted-foreground/70" />
              </div>
              <Button variant="outline" size="icon" className="size-9 border-border bg-card text-muted-foreground" onClick={toggleTheme} aria-label="Toggle color theme">
                {theme === "dark" ? <Sun /> : <Moon />}
              </Button>
              <a href={profileUrl} target="_blank" rel="noreferrer" className="relative ml-1">
                <Avatar className="size-9 ring-2 ring-border"><AvatarImage src={avatarUrl} alt="EDnotSheeran GitHub profile" /><AvatarFallback>ED</AvatarFallback></Avatar>
                <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-background bg-primary" />
              </a>
            </div>
          </header>

          <div className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-6 sm:px-6 sm:pb-8 sm:pt-9 lg:px-8 xl:px-10 2xl:px-12">
            <div className="mb-6 sm:hidden">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search games..." aria-label="Search games" className="h-11 border-border bg-card pl-9 text-sm" />
              </div>
            </div>

            {activeItem === "Discover" && (
              <>
                <section className="mb-7 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="mb-3 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-foreground"><span className="h-px w-5 bg-primary" /> THE ARCADE IS YOURS</div>
                    <h1 className="font-heading text-[clamp(2rem,5vw,2.875rem)] font-semibold leading-tight tracking-[-0.065em]">Ready, player<span className="text-primary">.</span></h1>
                    <p className="mt-2 text-sm text-muted-foreground">Your next favorite game is just around the corner.</p>
                  </div>
                  <Badge variant="outline" className="gap-2 rounded-full border-border px-3 py-1.5 font-mono text-[9px] font-normal tracking-[0.12em] text-muted-foreground"><span className="size-1.5 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" /> PERSONAL ARCADE</Badge>
                </section>
                <Card className="relative isolate mb-9 min-h-[250px] overflow-hidden rounded-2xl border-border bg-card shadow-none sm:mb-12 sm:min-h-[285px]">
                  <div className="pointer-events-none absolute -right-12 -top-40 size-[440px] rounded-full bg-primary/10 blur-[100px]" />
                  <div className="pointer-events-none absolute right-[8%] top-1/2 hidden size-[220px] -translate-y-1/2 items-center justify-center xl:flex">
                    <div className="absolute h-[115px] w-[220px] rotate-[-28deg] rounded-[50%] border border-primary/25" />
                    <div className="absolute h-[210px] w-[165px] rotate-[42deg] rounded-[50%] border border-primary/20" />
                    <div className="grid size-32 rotate-[-9deg] place-items-center rounded-[34px] border border-primary/30 bg-primary/5 text-primary shadow-[0_0_70px_color-mix(in_oklch,var(--primary)_12%,transparent)]"><Gamepad2 className="size-[72px] stroke-[1.15]" /></div>
                    <Sparkles className="absolute right-3 top-3 size-6 text-primary" />
                    <span className="absolute bottom-4 left-2 text-xl text-primary">✳</span>
                  </div>
                  <CardContent className="relative z-10 flex min-h-[250px] flex-col items-start justify-center p-5 sm:min-h-[285px] sm:p-8 lg:p-10">
                    <Badge className="mb-5 gap-1.5 border-0 bg-primary/10 px-2.5 py-1 font-mono text-[9px] font-normal tracking-[0.12em] text-primary hover:bg-primary/10"><Sparkles className="size-3" /> A NEW ERA OF PLAY</Badge>
                    <h2 className="font-heading text-[clamp(1.8rem,4.5vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.06em]">A world of games.<br /><span className="text-primary">One place to play.</span></h2>
                    <p className="mt-3 max-w-sm text-xs leading-6 text-muted-foreground">A growing collection of experiences, built one game at a time.</p>
                    <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-[9px] tracking-[0.1em] text-muted-foreground sm:mt-7"><Gamepad2 className="size-4 text-primary" /> YOUR PERSONAL GAME LIBRARY <span className="mx-1 h-3 w-px bg-border" /> BUILT TO PLAY</div>
                  </CardContent>
                  <span className="absolute bottom-5 right-6 font-mono text-[10px] text-muted-foreground">01 <span className="text-muted-foreground/50">/ 01</span></span>
                </Card>
              </>
            )}

            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-foreground"><span className="h-px w-5 bg-primary" /> {activeItem === "Achievements" ? "YOUR PROGRESS" : activeItem === "Favorites" ? "SAVED FOR LATER" : "THE COLLECTION"}</div>
                  <h1 className="font-heading text-2xl font-semibold tracking-[-0.045em]">{activeItem === "Discover" ? "Game library" : activeItem}</h1>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {activeItem === "Favorites" ? "Your personal selection of games." : activeItem === "Achievements" ? `${unlockedCount} of ${totalCount} achievements unlocked across your games.` : activeItem === "My library" ? "Every game available in your PLAYROOM." : "Pick a game and jump right in."}
                  </p>
                </div>
                {activeItem !== "Achievements" && (
                  <Button variant="outline" size="sm" className="gap-2 border-border bg-card text-xs text-muted-foreground" onClick={() => setSearch("")}>
                    <Settings2 className="size-3.5" /> Clear search
                  </Button>
                )}
              </div>

              {activeItem === "Achievements" ? (
                achievements.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {achievements.map((achievement) => {
                      const percent = achievement.target > 0 ? Math.round((achievement.progress / achievement.target) * 100) : 0;
                      return (
                        <Card key={`${achievement.gameSlug}:${achievement.id}`} className={`rounded-xl border-border bg-card shadow-none ${achievement.unlocked ? "border-primary/35" : ""}`}>
                          <CardContent className="flex gap-3 p-4">
                            <div className={`grid size-11 shrink-0 place-items-center rounded-xl border ${achievement.unlocked ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-muted text-muted-foreground"}`}>
                              {achievement.unlocked ? <Trophy className="size-5" /> : <LockKeyhole className="size-5" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-sm">{achievement.title}</CardTitle>
                                {achievement.unlocked && <Badge className="border-0 bg-primary/10 text-[9px] text-primary hover:bg-primary/10">UNLOCKED</Badge>}
                              </div>
                              <p className="mt-1 text-xs leading-5 text-muted-foreground">{achievement.description}</p>
                              <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[9px] text-muted-foreground">
                                <span>{achievement.gameTitle}</span>
                                <span>{achievement.unlocked ? "COMPLETE" : `${achievement.progress.toLocaleString()} / ${achievement.target.toLocaleString()}`}</span>
                              </div>
                              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${achievement.unlocked ? 100 : percent}%` }} /></div>
                              {achievement.unlocked && (
                                <a
                                  href={withBasePath(`/share/achievement/?game=${encodeURIComponent(achievement.gameSlug)}&achievement=${encodeURIComponent(achievement.id)}`)}
                                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80"
                                >
                                  <Share2 className="size-3.5" /> Share achievement
                                </a>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState icon="trophy" title="Your achievements await." description="Play a game to start unlocking achievements. Your progress will appear here automatically." />
                )
              ) : visibleGames.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:gap-5">
                  {visibleGames.map((game) => (
                    <Card key={game.slug} className="relative overflow-hidden rounded-xl border-border bg-card py-0 shadow-none transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_12px_40px_color-mix(in_oklch,var(--primary)_8%,transparent)]">
                      <Link href={`/play/${game.slug}/`} className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                          {game.cover ? <img src={withBasePath(game.cover)} alt={`${game.title} cover`} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent_62%)] text-primary"><Gamepad2 className="size-14 stroke-[1.1]" /></div>}
                          <Badge className="absolute left-3 top-3 border-0 bg-background/85 font-mono text-[9px] text-foreground backdrop-blur">HTML GAME</Badge>
                          <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100"><Play className="ml-0.5 size-4 fill-current" /></span>
                        </div>
                        <CardContent className="flex items-center gap-3 p-3.5 sm:p-4">
                          <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-muted">{game.icon ? <img src={withBasePath(game.icon)} alt="" className="size-full object-cover" /> : <Gamepad2 className="size-5 text-primary" />}</span>
                          <span className="min-w-0 flex-1">
                            <CardTitle className="truncate text-sm font-semibold">{game.title}</CardTitle>
                            <span className="mt-1 block font-mono text-[9px] tracking-[0.1em] text-muted-foreground">READY TO PLAY</span>
                          </span>
                          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                        </CardContent>
                      </Link>
                      <Button type="button" size="icon" variant="secondary" aria-label={favorites.includes(game.slug) ? `Remove ${game.title} from favorites` : `Add ${game.title} to favorites`} aria-pressed={favorites.includes(game.slug)} onClick={() => toggleFavorite(game.slug)} className="absolute right-3 top-3 z-10 size-9 rounded-full border border-border/70 bg-background/90 text-foreground shadow-md backdrop-blur hover:bg-background">
                        <Heart className={`size-4 ${favorites.includes(game.slug) ? "fill-primary text-primary" : ""}`} />
                      </Button>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={activeItem === "Favorites" ? "heart" : search ? "search" : "gamepad"}
                  title={activeItem === "Favorites" ? (search ? "No matching favorites." : "No favorites yet.") : search ? "No games found." : "Your library starts here."}
                  description={activeItem === "Favorites" ? "Tap the heart on any game card to save it here." : search ? "Try a different search term or clear your search." : "Add a game folder to public/games with an index.html file. It will appear here automatically after the next build."}
                  action={activeItem === "Favorites" ? () => setActiveItem("Discover") : search ? () => setSearch("") : undefined}
                  actionLabel={activeItem === "Favorites" ? "Explore games" : "Clear search"}
                />
              )}
            </section>

            <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 font-mono text-[9px] tracking-[0.1em] text-muted-foreground/70">
              <span>© 2026 PLAYROOM</span>
              <span className="hidden sm:inline">MADE FOR THE LOVE OF PLAY <span className="text-primary">♥</span></span>
              <a href={profileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-primary">BUILT BY EDNOTSHEERAN <span className="grid size-6 place-items-center rounded-md bg-white"><img src="https://github.githubassets.com/assets/pinned-octocat-093da3e6fa40.svg" alt="" className="size-4" /></span><ArrowUpRight className="size-3" /></a>
            </footer>
          </div>

          <nav className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+12px)] z-30 mx-auto grid max-w-[560px] grid-cols-4 rounded-full border border-border/80 bg-card/90 px-3 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.2)] backdrop-blur-2xl lg:hidden" aria-label="Mobile navigation">
            {navigation.map(({ label, icon: Icon }) => (
              <Button key={label} variant="ghost" onClick={() => { setActiveItem(label); setSearch(""); }} aria-current={activeItem === label ? "page" : undefined} className={`h-12 flex-col gap-1 rounded-full px-1 text-[9px] transition-colors ${activeItem === label ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/70"}`}>
                <Icon className="size-[18px]" />
                <span>{label}</span>
              </Button>
            ))}
          </nav>
        </main>
      </div>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
  action,
  actionLabel,
}: {
  icon: "trophy" | "heart" | "search" | "gamepad";
  title: string;
  description: string;
  action?: () => void;
  actionLabel?: string;
}) {
  const Icon = icon === "trophy" ? Trophy : icon === "heart" ? Heart : icon === "search" ? Search : Gamepad2;
  return (
    <Card className="mt-5 rounded-xl border-dashed border-border bg-card/40 shadow-none">
      <CardContent className="flex min-h-[245px] flex-col items-center justify-center px-5 py-10 text-center">
        <div className="mb-4 grid size-14 place-items-center rounded-2xl border border-border bg-muted text-primary"><Icon className="size-6" /></div>
        <CardTitle className="text-lg tracking-[-0.03em]">{title}</CardTitle>
        <CardDescription className="mt-2 max-w-sm text-xs leading-5">{description}</CardDescription>
        {action && <Button variant="outline" size="sm" className="mt-5" onClick={action}>{actionLabel}</Button>}
      </CardContent>
    </Card>
  );
}
