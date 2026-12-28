"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Clock3,
  Compass,
  FolderGit,
  Gamepad2,
  Heart,
  LayoutGrid,
  Moon,
  Search,
  Settings2,
  Sparkles,
  Sun,
  Trophy,
  Zap,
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

const navigation = [
  { label: "Discover", icon: Compass },
  { label: "My library", icon: LayoutGrid },
  { label: "Favorites", icon: Heart },
  { label: "Achievements", icon: Trophy },
];

type DashboardProps = {
  games: Game[];
  version: string;
};

export function Dashboard({ games, version }: DashboardProps) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeItem, setActiveItem] = useState("Discover");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("games-theme");
    const nextTheme = savedTheme === "light" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    window.localStorage.setItem("games-theme", nextTheme);
  };

  const filteredGames = useMemo(
    () =>
      games.filter((game) =>
        game.title.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [games, search],
  );

  return (
    <div className="min-h-svh bg-background text-foreground">
      <div className="mx-auto flex min-h-svh w-full max-w-[1600px]">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 lg:flex xl:w-64 xl:px-5 xl:py-7">
          <Link
            href="/"
            className="mb-14 flex items-center gap-3 px-2"
            aria-label="Playroom home"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[0_0_28px_color-mix(in_oklch,var(--primary)_22%,transparent)]">
              <Gamepad2 className="size-5" />
            </span>
            <span className="font-heading text-[19px] font-bold tracking-[-0.07em]">
              PLAY<span className="text-primary">ROOM</span>
            </span>
            <Badge
              variant="outline"
              className="ml-auto border-sidebar-border px-1.5 font-mono text-[9px] text-muted-foreground"
            >
              v{version}
            </Badge>
          </Link>

          <div className="mb-3 px-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
            YOUR SPACE
          </div>
          <nav className="flex flex-col gap-1" aria-label="Main navigation">
            {navigation.map(({ label, icon: Icon }) => (
              <Button
                key={label}
                variant="ghost"
                className={`h-11 justify-start gap-3 rounded-lg px-3 text-[13px] ${activeItem === label ? "bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent" : "text-muted-foreground"}`}
                onClick={() => setActiveItem(label)}
              >
                <Icon
                  className={`size-[17px] ${activeItem === label ? "text-primary" : ""}`}
                />
                {label}
                {label === "Discover" && (
                  <span className="ml-auto size-1.5 rounded-full bg-primary" />
                )}
              </Button>
            ))}
          </nav>

          <div className="mt-auto">
            <Separator className="mb-5 bg-sidebar-border" />
            <div className="mb-3 px-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
              PREFERENCES
            </div>
            <Button
              variant="ghost"
              onClick={toggleTheme}
              className="h-11 w-full justify-start gap-3 rounded-lg px-3 text-[13px] text-muted-foreground"
            >
              {theme === "dark" ? (
                <Sun className="size-[17px]" />
              ) : (
                <Moon className="size-[17px]" />
              )}
              {theme === "dark" ? "Light appearance" : "Dark appearance"}
            </Button>
            <a
              href={profileUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex items-center gap-3 rounded-xl border border-sidebar-border bg-card/60 p-3 transition-colors hover:bg-accent"
            >
              <Avatar className="size-9">
                <AvatarImage src={avatarUrl} alt="EDnotSheeran" />
                <AvatarFallback>ED</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold">
                  EDnotSheeran
                </span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">
                  GitHub profile
                </span>
              </span>
              <ArrowUpRight className="size-4 text-muted-foreground" />
            </a>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-background/90 px-4 backdrop-blur-xl sm:h-[72px] sm:px-6 lg:px-8 xl:px-10">
            <Link href="/" className="flex shrink-0 items-center gap-2 lg:hidden" aria-label="Playroom home">
              <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Gamepad2 className="size-[18px]" /></span>
              <span className="font-heading text-base font-bold tracking-[-0.07em]">PLAY<span className="text-primary">ROOM</span></span>
            </Link>
            <div className="hidden font-mono text-[10px] tracking-[0.13em] text-muted-foreground lg:block">
              YOUR ARCADE <span className="mx-2 text-border">/</span>
              <span className="text-foreground">{activeItem.toUpperCase()}</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="relative hidden w-[230px] sm:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search games..."
                  aria-label="Search games"
                  className="h-9 border-border bg-card pl-9 text-xs placeholder:text-muted-foreground/70"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                className="size-9 border-border bg-card text-muted-foreground"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
              >
                {theme === "dark" ? <Sun /> : <Moon />}
              </Button>
              <a
                href={profileUrl}
                target="_blank"
                rel="noreferrer"
                className="relative ml-1"
              >
                <Avatar className="size-9 ring-2 ring-border">
                  <AvatarImage
                    src={avatarUrl}
                    alt="EDnotSheeran GitHub profile"
                  />
                  <AvatarFallback>ED</AvatarFallback>
                </Avatar>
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

            <section className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="mb-3 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
                  <span className="h-px w-5 bg-primary" /> THE ARCADE IS YOURS
                </div>
                <h1 className="font-heading text-[clamp(2rem,5vw,2.875rem)] font-semibold leading-tight tracking-[-0.065em]">
                  Ready, player<span className="text-primary">.</span>
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Your next favorite game is just around the corner.
                </p>
              </div>
              <Badge
                variant="outline"
                className="gap-2 rounded-full border-border px-3 py-1.5 font-mono text-[9px] font-normal tracking-[0.12em] text-muted-foreground"
              >
                <span className="size-1.5 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
                PERSONAL ARCADE
              </Badge>
            </section>

            <Card className="relative isolate mb-9 min-h-[250px] overflow-hidden rounded-2xl border-border bg-card shadow-none sm:mb-12 sm:min-h-[285px]">
              <div className="pointer-events-none absolute -right-12 -top-40 size-[440px] rounded-full bg-primary/10 blur-[100px]" />
              <div className="pointer-events-none absolute right-[8%] top-1/2 hidden size-[220px] -translate-y-1/2 items-center justify-center xl:flex">
                <div className="absolute h-[115px] w-[220px] rotate-[-28deg] rounded-[50%] border border-primary/25" />
                <div className="absolute h-[210px] w-[165px] rotate-[42deg] rounded-[50%] border border-primary/20" />
                <div className="grid size-32 rotate-[-9deg] place-items-center rounded-[34px] border border-primary/30 bg-primary/5 text-primary shadow-[0_0_70px_color-mix(in_oklch,var(--primary)_12%,transparent)]">
                  <Gamepad2 className="size-[72px] stroke-[1.15]" />
                </div>
                <Sparkles className="absolute right-3 top-3 size-6 text-primary" />
                <span className="absolute bottom-4 left-2 text-xl text-primary">
                  ✳
                </span>
              </div>
              <CardContent className="relative z-10 flex min-h-[250px] flex-col items-start justify-center p-5 sm:min-h-[285px] sm:p-8 lg:p-10">
                <Badge className="mb-5 gap-1.5 border-0 bg-primary/10 px-2.5 py-1 font-mono text-[9px] font-normal tracking-[0.12em] text-primary hover:bg-primary/10">
                  <Sparkles className="size-3" /> A NEW ERA OF PLAY
                </Badge>
                <h2 className="font-heading text-[clamp(1.8rem,4.5vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.06em]">
                  A world of games.
                  <br />
                  <span className="text-primary">One place to play.</span>
                </h2>
                <p className="mt-3 max-w-sm text-xs leading-6 text-muted-foreground">
                  A growing collection of experiences, built one game at a time.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-[9px] tracking-[0.1em] text-muted-foreground sm:mt-7">
                  <Gamepad2 className="size-4 text-primary" /> YOUR PERSONAL
                  GAME LIBRARY
                  <span className="mx-1 h-3 w-px bg-border" /> BUILT TO PLAY
                </div>
              </CardContent>
              <span className="absolute bottom-5 right-6 font-mono text-[10px] text-muted-foreground">
                01 <span className="text-muted-foreground/50">/ 01</span>
              </span>
            </Card>

            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <div className="mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
                    <span className="h-px w-5 bg-primary" /> THE COLLECTION
                  </div>
                  <h2 className="font-heading text-2xl font-semibold tracking-[-0.045em]">
                    Game library
                  </h2>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 border-border bg-card text-xs text-muted-foreground"
                  onClick={() => setSearch("")}
                >
                  <Settings2 className="size-3.5" /> Clear search
                </Button>
              </div>

              <div className="flex items-center justify-between border-b border-border">
                <div className="flex items-center gap-6">
                  <div className="border-b-2 border-primary pb-3 text-xs font-medium text-foreground">
                    All games{" "}
                    <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">
                      {String(games.length).padStart(2, "0")}
                    </span>
                  </div>
                </div>
                <span className="pb-3 font-mono text-[9px] tracking-wider text-muted-foreground">
                  SORT BY <strong className="ml-1 font-medium text-foreground">TITLE</strong>
                </span>
              </div>

              {filteredGames.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:grid-cols-2 xl:grid-cols-3 2xl:gap-5">
                  {filteredGames.map((game) => (
                    <Link
                      key={game.slug}
                      href={`/play/${game.slug}/`}
                      className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Card className="h-full overflow-hidden rounded-xl border-border bg-card py-0 shadow-none transition-all duration-200 group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-[0_12px_40px_color-mix(in_oklch,var(--primary)_8%,transparent)]">
                        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                          {game.cover ? (
                            <img
                              src={withBasePath(game.cover)}
                              alt={`${game.title} cover`}
                              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent_62%)] text-primary">
                              <Gamepad2 className="size-14 stroke-[1.1]" />
                            </div>
                          )}
                          <Badge className="absolute left-3 top-3 border-0 bg-background/85 font-mono text-[9px] text-foreground backdrop-blur">
                            HTML GAME
                          </Badge>
                          <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                            <Play className="ml-0.5 size-4 fill-current" />
                          </span>
                        </div>
                        <CardContent className="flex items-center gap-3 p-3.5 sm:p-4">
                          <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-muted">
                            {game.icon ? (
                              <img
                                src={withBasePath(game.icon)}
                                alt=""
                                className="size-full object-cover"
                              />
                            ) : (
                              <Gamepad2 className="size-5 text-primary" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <CardTitle className="truncate text-sm font-semibold">
                              {game.title}
                            </CardTitle>
                            <span className="mt-1 block font-mono text-[9px] tracking-[0.1em] text-muted-foreground">
                              READY TO PLAY
                            </span>
                          </span>
                          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card className="mt-5 rounded-xl border-dashed border-border bg-card/40 shadow-none">
                  <CardContent className="flex min-h-[245px] flex-col items-center justify-center px-5 py-10 text-center">
                    <div className="mb-4 grid size-14 place-items-center rounded-2xl border border-border bg-muted text-primary">
                      {search ? (
                        <Search className="size-6" />
                      ) : (
                        <Gamepad2 className="size-7" />
                      )}
                    </div>
                    <div className="mb-2 font-mono text-[9px] tracking-[0.18em] text-primary">
                      {search ? "NO MATCHES" : "SOMETHING GOOD IS LOADING"}
                    </div>
                    <CardTitle className="text-lg tracking-[-0.03em]">
                      {search ? "No games found." : "Your library starts here."}
                    </CardTitle>
                    <CardDescription className="mt-2 max-w-sm text-xs leading-5">
                      {search
                        ? "Try a different search term or clear your search."
                        : "Add a game folder to public/games with an index.html file. It will appear here automatically after the next build."}
                    </CardDescription>
                    {!search && (
                      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                        <Badge
                          variant="outline"
                          className="gap-1.5 border-border text-[10px] font-normal text-muted-foreground"
                        >
                          <Zap className="size-3 text-primary" /> Independent games
                        </Badge>
                        <Badge
                          variant="outline"
                          className="gap-1.5 border-border text-[10px] font-normal text-muted-foreground"
                        >
                          <Clock3 className="size-3 text-primary" /> Pick up and play
                        </Badge>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </section>

            <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 font-mono text-[9px] tracking-[0.1em] text-muted-foreground/70">
              <span>© 2026 PLAYROOM</span>
              <span className="hidden sm:inline">
                MADE FOR THE LOVE OF PLAY <span className="text-primary">♥</span>
              </span>
              <a
                href={profileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
              >
                BUILT BY EDNOTSHEERAN <FolderGit className="size-3" />
                <ArrowUpRight className="size-3" />
              </a>
            </footer>
          </div>
          <nav className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+12px)] z-30 mx-auto grid max-w-[560px] grid-cols-4 rounded-full border border-border/80 bg-card/90 px-3 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.2)] backdrop-blur-2xl lg:hidden" aria-label="Mobile navigation">
            {navigation.map(({ label, icon: Icon }) => (
              <Button key={label} variant="ghost" onClick={() => setActiveItem(label)} aria-current={activeItem === label ? "page" : undefined} className={`h-12 flex-col gap-1 rounded-full px-1 text-[9px] transition-colors ${activeItem === label ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/70"}`}>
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
