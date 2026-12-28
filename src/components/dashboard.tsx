"use client";

import Link from "next/link";
import englishDictionary from "@/dictionaries/en.json";
import portugueseDictionary from "@/dictionaries/pt-BR.json";
import {
  ArrowUpRight,
  Compass,
  Gamepad2,
  Heart,
  LayoutGrid,
  LockKeyhole,
  Moon,
  Search,
  Settings,
  Share2,
  Settings2,
  Sparkles,
  Sun,
  Trophy,
  Play,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "@/components/ui/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Game } from "@/lib/games";
import { withBasePath } from "@/lib/site-config";

const profileUrl = "https://github.com/EDnotSheeran";
const avatarUrl = "https://avatars.githubusercontent.com/u/55529750?v=4";
const FAVORITES_KEY = "playroom:favorites";
const PREFERENCES_KEY = "playroom:preferences";
const LANGUAGE_KEY = "playroom:language";

const springTransition = { type: "spring" as const, stiffness: 320, damping: 26 };
const pageEntrance = {
  hidden: { opacity: 0, y: 24, scale: 0.985 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { ...springTransition, staggerChildren: 0.075 } },
};
const itemEntrance = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: springTransition },
};
type Language = "en" | "pt-BR";
const dictionaries: Record<Language, Record<string, string>> = {
  en: englishDictionary,
  "pt-BR": portugueseDictionary,
};
function translate(language: Language, value: string) {
  return dictionaries[language][value] ?? value;
}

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
  const [language, setLanguage] = useState<Language>("en");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const t = (value: string) => translate(language, value);
  const [activeItem, setActiveItem] = useState<NavigationItem>("Discover");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const prefersReducedMotion = useReducedMotion();
  const entranceVariants = prefersReducedMotion ? undefined : pageEntrance;
  const itemVariants = prefersReducedMotion ? undefined : itemEntrance;

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem(LANGUAGE_KEY);
    const browserLanguage = navigator.language.toLowerCase().startsWith("pt") ? "pt-BR" : "en";
    const initialLanguage: Language = storedLanguage === "pt-BR" || storedLanguage === "en" ? storedLanguage : browserLanguage;
    setLanguage(initialLanguage);
    document.documentElement.lang = initialLanguage;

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

  const changeLanguage = (nextLanguage: Language) => {
    setLanguage(nextLanguage);
    window.localStorage.setItem(LANGUAGE_KEY, nextLanguage);
    document.documentElement.lang = nextLanguage;
  };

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

  const toggleFavorite = (slug: string, gameTitle: string) => {
    const isFavorite = favorites.includes(slug);
    const nextFavorites = isFavorite
      ? favorites.filter((item) => item !== slug)
      : [...favorites, slug];
    setFavorites(nextFavorites);
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(nextFavorites));
    toast.add({
      title: isFavorite ? t("Removed from favorites") : t("Added to favorites"),
      description: gameTitle,
      type: "success",
    });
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
  const SectionHeading = activeItem === "Discover" ? "h2" : "h1";

  return (
    <motion.div className="min-h-svh bg-background text-foreground" initial={prefersReducedMotion ? false : "hidden"} animate="visible" variants={entranceVariants}>
      <div className="mx-auto flex min-h-svh w-full max-w-[1600px]">
        <motion.aside className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 lg:flex xl:w-64 xl:px-5 xl:py-7" initial={prefersReducedMotion ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={springTransition}>
          <Link href="/" className="mb-14 flex items-center gap-3 rounded-md px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background" aria-label="Playroom home">
            <img src={withBasePath("/icon.svg")} alt="" className="size-9 rounded-xl" />
            <span className="font-heading text-[19px] font-bold tracking-[-0.07em]">
              PLAY<span className="text-primary">ROOM</span>
            </span>
            <Badge variant="outline" className="ml-auto border-sidebar-border px-1.5 font-mono text-[9px] text-muted-foreground">
              v{version}
            </Badge>
          </Link>

          <div className="mb-3 px-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground">{t("YOUR SPACE")}</div>
          <nav className="flex flex-col gap-1" aria-label={t("Main navigation")}>
            {navigation.map(({ label, icon: Icon }) => (
              <Button
                key={label}
                variant="ghost"
                aria-current={activeItem === label ? "page" : undefined}
                className={`h-11 justify-start gap-3 rounded-lg px-3 text-[13px] ${activeItem === label ? "bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent" : "text-muted-foreground"}`}
                onClick={() => { setActiveItem(label); setSearch(""); }}
              >
                <Icon className={`size-[17px] ${activeItem === label ? "text-primary" : ""}`} />
                {t(label)}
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
            <div className="mb-3 px-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground">{t("PREFERENCES")}</div>
            <Button variant="ghost" onClick={() => setSettingsOpen(true)} className="h-11 w-full justify-start gap-3 rounded-lg px-3 text-[13px] text-muted-foreground">
              <Settings className="size-[17px]" /> {t("Settings")}
            </Button>
            <a href={profileUrl} target="_blank" rel="noreferrer" className="mt-5 flex items-center gap-3 rounded-xl border border-sidebar-border bg-card/60 p-3 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              <Avatar className="size-9"><AvatarImage src={avatarUrl} alt="EDnotSheeran" /><AvatarFallback>ED</AvatarFallback></Avatar>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold">EDnotSheeran</span>
                <span className="mt-0.5 block text-[10px] text-muted-foreground">{t("GitHub profile")}</span>
              </span>
              <ArrowUpRight className="size-4 text-muted-foreground" />
            </a>
          </div>
        </motion.aside>

        <main className="min-w-0 flex-1">
          <motion.header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-background/90 px-4 backdrop-blur-xl sm:h-[72px] sm:px-6 lg:px-8 xl:px-10" initial={prefersReducedMotion ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...springTransition, delay: 0.08 }}>
            <Link href="/" className="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:hidden" aria-label="Playroom home">
              <img src={withBasePath("/icon.svg")} alt="" className="size-8 rounded-lg" />
              <span className="font-heading text-base font-bold tracking-[-0.07em]">PLAY<span className="text-primary">ROOM</span></span>
            </Link>
            <div className="hidden font-mono text-[10px] tracking-[0.13em] text-muted-foreground lg:block">
              {t("YOUR ARCADE")} <span className="mx-2 text-border">/</span><span className="text-foreground">{t(activeItem).toUpperCase()}</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden w-[230px] sm:block">
                <InputGroup className="h-9 border-border bg-card">
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                  <InputGroupInput
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t("Search games...")}
                    aria-label={t("Search games")}
                    className="text-xs placeholder:text-muted-foreground/70"
                  />
                </InputGroup>
              </div>
              <Tooltip>
                <TooltipTrigger render={<Button variant="outline" size="icon" className="size-11 border-border bg-card text-muted-foreground" onClick={() => setSettingsOpen(true)} aria-label={t("Settings")}><Settings /></Button>} />
                <TooltipContent>{t("Settings")}</TooltipContent>
              </Tooltip>
            </div>
          </motion.header>

          <div className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-6 sm:px-6 sm:pb-8 sm:pt-9 lg:px-8 xl:px-10 2xl:px-12">
            <div className="mb-6 sm:hidden">
              <InputGroup className="h-11 border-border bg-card">
                <InputGroupAddon>
                  <Search />
                </InputGroupAddon>
                <InputGroupInput
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t("Search games...")}
                  aria-label={t("Search games")}
                  className="text-sm"
                />
              </InputGroup>
            </div>

            {activeItem === "Discover" && (
              <>
                <motion.section className="mb-7 flex flex-wrap items-end justify-between gap-4" initial={prefersReducedMotion ? false : "hidden"} animate="visible" variants={itemVariants}>
                  <div>
                    <div className="mb-3 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-foreground"><span className="h-px w-5 bg-primary" /> {t("THE ARCADE IS YOURS")}</div>
                    <h1 className="font-heading text-[clamp(2rem,5vw,2.875rem)] font-semibold leading-tight tracking-[-0.065em]">{t("Ready, player")}<span className="text-primary">.</span></h1>
                    <p className="mt-2 text-sm text-muted-foreground">{t("Your next favorite game is just around the corner.")}</p>
                  </div>
                  <Badge variant="outline" className="gap-2 rounded-full border-border px-3 py-1.5 font-mono text-[9px] font-normal tracking-[0.12em] text-muted-foreground"><span className="size-1.5 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" /> {t("PERSONAL ARCADE")}</Badge>
                </motion.section>
                <motion.div variants={itemVariants}>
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
                    <Badge className="mb-5 gap-1.5 border-0 bg-primary/10 px-2.5 py-1 font-mono text-[9px] font-normal tracking-[0.12em] text-primary hover:bg-primary/10"><Sparkles className="size-3" /> {t("A NEW ERA OF PLAY")}</Badge>
                    <h2 className="font-heading text-[clamp(1.8rem,4.5vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.06em]">{t("A world of games.")}<br /><span className="text-primary">{t("One place to play.")}</span></h2>
                    <p className="mt-3 max-w-sm text-xs leading-6 text-muted-foreground">{t("A growing collection of experiences, built one game at a time.")}</p>
                    <div className="mt-6 flex flex-wrap items-center gap-2 font-mono text-[9px] tracking-[0.1em] text-muted-foreground sm:mt-7"><Gamepad2 className="size-4 text-primary" /> {t("YOUR PERSONAL GAME LIBRARY")} <span className="mx-1 h-3 w-px bg-border" /> {t("BUILT TO PLAY")}</div>
                  </CardContent>
                  <span className="absolute bottom-5 right-6 font-mono text-[10px] text-muted-foreground">01 <span className="text-muted-foreground/50">/ 01</span></span>
                </Card>
                </motion.div>
              </>
            )}

            <motion.section key={activeItem} initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={springTransition}>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-foreground"><span className="h-px w-5 bg-primary" /> {t(activeItem === "Achievements" ? "YOUR PROGRESS" : activeItem === "Favorites" ? "SAVED FOR LATER" : "THE COLLECTION")}</div>
                  <SectionHeading className="font-heading text-2xl font-semibold tracking-[-0.045em]">{t(activeItem === "Discover" ? "Game library" : activeItem)}</SectionHeading>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {activeItem === "Favorites" ? t("Your personal selection of games.") : activeItem === "Achievements" ? `${unlockedCount} / ${totalCount} ${t("achievements unlocked across your games")}.` : activeItem === "My library" ? t("Every game available in your PLAYROOM.") : t("Pick a game and jump right in.")}
                  </p>
                </div>
                {activeItem !== "Achievements" && (
                  <Button variant="outline" size="sm" className="min-h-11 gap-2 border-border bg-card px-3 text-xs text-muted-foreground" onClick={() => setSearch("")}>
                    <Settings2 className="size-3.5" /> {t("Clear search")}
                  </Button>
                )}
              </div>

              {activeItem === "Achievements" ? (
                achievements.length > 0 ? (
                  <motion.div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" variants={itemVariants} initial="hidden" animate="visible">
                    {achievements.map((achievement) => {
                      const percent = achievement.target > 0 ? Math.round((achievement.progress / achievement.target) * 100) : 0;
                      return (
                        <motion.div key={`${achievement.gameSlug}:${achievement.id}`} variants={itemVariants} whileHover={prefersReducedMotion ? undefined : { y: -5, scale: 1.015 }} transition={springTransition}>
                        <Card className={`rounded-xl border-border bg-card shadow-none ${achievement.unlocked ? "border-primary/35 shadow-[0_0_28px_color-mix(in_oklch,var(--primary)_12%,transparent)]" : ""}`}>
                          <CardContent className="flex gap-3 p-4">
                            <motion.div
                              className={`relative grid size-11 shrink-0 place-items-center rounded-xl border ${achievement.unlocked ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-muted text-muted-foreground"}`}
                              initial={prefersReducedMotion || !achievement.unlocked ? false : { scale: 0.65, rotate: -18 }}
                              animate={achievement.unlocked ? { scale: 1, rotate: 0 } : undefined}
                              transition={springTransition}
                            >
                              {achievement.unlocked ? (
                                <>
                                  <Trophy className="size-5" />
                                  {!prefersReducedMotion && (
                                    <motion.span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute -right-1 -top-1 text-primary"
                                      initial={{ opacity: 0, scale: 0, rotate: -35 }}
                                      animate={{ opacity: [0, 1, 0.85], scale: [0, 1.25, 1], rotate: [-35, 12, 0] }}
                                      transition={{ duration: 0.65, delay: 0.18, ease: "easeOut" }}
                                    >
                                      <Sparkles className="size-4" />
                                    </motion.span>
                                  )}
                                </>
                              ) : (
                                <LockKeyhole className="size-5" />
                              )}
                            </motion.div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <CardTitle className="text-sm">{achievement.title}</CardTitle>
                                {achievement.unlocked && <Badge className="border-0 bg-primary/10 text-[9px] text-primary hover:bg-primary/10">{t("UNLOCKED")}</Badge>}
                              </div>
                              <p className="mt-1 text-xs leading-5 text-muted-foreground">{achievement.description}</p>
                              <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[9px] text-muted-foreground">
                                <span>{achievement.gameTitle}</span>
                                <span>{achievement.unlocked ? t("COMPLETE") : `${achievement.progress.toLocaleString()} / ${achievement.target.toLocaleString()}`}</span>
                              </div>
                              <Progress
                                value={achievement.unlocked ? 100 : percent}
                                aria-label={`${achievement.title}: ${percent}%`}
                                className="mt-2 [&_[data-slot=progress-track]]:h-1.5 [&_[data-slot=progress-indicator]]:transition-all [&_[data-slot=progress-indicator]]:duration-700 [&_[data-slot=progress-indicator]]:ease-out"
                              />
                              {achievement.unlocked && (
                                <a
                                  href={withBasePath(`/share/achievement/?game=${encodeURIComponent(achievement.gameSlug)}&achievement=${encodeURIComponent(achievement.id)}`)}
                                  className="mt-3 inline-flex items-center gap-1.5 rounded-sm text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                >
                                  <Share2 className="size-3.5" /> {t("Share achievement")}
                                </a>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                ) : (
                  <EmptyState icon="trophy" title={t("Your achievements await.")} description={t("Play a game to start unlocking achievements. Your progress will appear here automatically.")} />
                )
              ) : visibleGames.length > 0 ? (
                <motion.div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:gap-5" variants={itemVariants} initial="hidden" animate="visible">
                  {visibleGames.map((game, index) => (
                    <motion.div key={game.slug} variants={itemVariants} custom={index} whileHover={prefersReducedMotion ? undefined : { y: -8, scale: 1.025 }} whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }} transition={springTransition}>
                    <Card className="relative overflow-hidden rounded-xl border-border bg-card py-0 shadow-none transition-all duration-300 hover:border-primary/50 hover:shadow-[0_18px_48px_color-mix(in_oklch,var(--primary)_18%,transparent)]">
                      <Link href={`/play/${game.slug}/`} className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                          {game.cover ? <img src={withBasePath(game.cover)} alt={`${game.title} cover`} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" /> : <div className="grid size-full place-items-center bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent_62%)] text-primary"><Gamepad2 className="size-14 stroke-[1.1]" /></div>}
                          <Badge className="absolute left-3 top-3 border-0 bg-background/85 font-mono text-[9px] text-foreground backdrop-blur">{t("HTML GAME")}</Badge>
                          <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100"><Play className="ml-0.5 size-4 fill-current" /></span>
                        </div>
                        <CardContent className="flex items-center gap-3 p-3.5 sm:p-4">
                          <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-muted">{game.icon ? <img src={withBasePath(game.icon)} alt="" className="size-full object-cover" /> : <Gamepad2 className="size-5 text-primary" />}</span>
                          <span className="min-w-0 flex-1">
                            <CardTitle className="truncate text-sm font-semibold">{game.title}</CardTitle>
                            <span className="mt-1 block font-mono text-[9px] tracking-[0.1em] text-muted-foreground">{t("READY TO PLAY")}</span>
                          </span>
                          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                        </CardContent>
                      </Link>
                      <Tooltip>
                        <TooltipTrigger render={<Button type="button" size="icon" variant="secondary" aria-label={`${t(favorites.includes(game.slug) ? "Remove from favorites" : "Add to favorites")}: ${game.title}`} aria-pressed={favorites.includes(game.slug)} onClick={() => toggleFavorite(game.slug, game.title)} className="absolute right-3 top-3 z-10 size-11 rounded-full border border-border/70 bg-background/90 text-foreground shadow-md backdrop-blur hover:bg-background" />}>
                          <Heart className={`size-4 ${favorites.includes(game.slug) ? "fill-primary text-primary" : ""}`} />
                        </TooltipTrigger>
                        <TooltipContent>{t(favorites.includes(game.slug) ? "Remove from favorites" : "Add to favorites")}</TooltipContent>
                      </Tooltip>
                    </Card>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <EmptyState
                  icon={activeItem === "Favorites" ? "heart" : search ? "search" : "gamepad"}
                  title={t(activeItem === "Favorites" ? (search ? "No matching favorites." : "No favorites yet.") : search ? "No games found." : "Your library starts here.")}
                  description={t(activeItem === "Favorites" ? "Tap the heart on any game card to save it here." : search ? "Try a different search term or clear your search." : "Add a game folder to public/games with an index.html file. It will appear here automatically after the next build.")}
                  action={activeItem === "Favorites" ? () => setActiveItem("Discover") : search ? () => setSearch("") : undefined}
                  actionLabel={t(activeItem === "Favorites" ? "Explore games" : "Clear search")}
                />
              )}
            </motion.section>

            <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 font-mono text-[9px] tracking-[0.1em] text-muted-foreground/70">
              <span>© 2026 PLAYROOM</span>
              <span className="hidden sm:inline">MADE FOR THE LOVE OF PLAY <span className="text-primary">♥</span></span>
              <a href={profileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">BUILT BY EDNOTSHEERAN <span className="grid size-6 place-items-center rounded-md bg-white"><img src="https://github.githubassets.com/assets/pinned-octocat-093da3e6fa40.svg" alt="" className="size-4" /></span><ArrowUpRight className="size-3" /></a>
            </footer>
          </div>

          <motion.nav className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+12px)] z-30 mx-auto grid max-w-[560px] grid-cols-4 rounded-full border border-border/80 bg-card/90 px-3 py-2 shadow-[0_12px_36px_rgba(0,0,0,0.2)] backdrop-blur-2xl lg:hidden" aria-label={t("Mobile navigation")} initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...springTransition, delay: 0.2 }}>
            {navigation.map(({ label, icon: Icon }) => (
              <Button key={label} variant="ghost" onClick={() => { setActiveItem(label); setSearch(""); }} aria-current={activeItem === label ? "page" : undefined} className={`h-12 flex-col gap-1 rounded-full px-1 text-[9px] transition-colors ${activeItem === label ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/70"}`}>
                <Icon className="size-[18px]" />
                <span>{t(label)}</span>
              </Button>
            ))}
          </motion.nav>

          <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
            <DialogContent
              showCloseButton={false}
              className="w-full max-w-md rounded-2xl border-border bg-card p-5 shadow-2xl sm:p-6"
            >
              <DialogHeader className="mb-2 flex-row items-start justify-between gap-4 space-y-0">
                <div>
                  <div className="mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-primary">
                    <Settings className="size-3.5" /> PLAYROOM
                  </div>
                  <DialogTitle className="font-heading text-xl font-semibold tracking-tight">
                    {t("Settings")}
                  </DialogTitle>
                </div>
                <DialogClose
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("Close")}
                      className="size-11 shrink-0 text-muted-foreground"
                    >
                      ×
                    </Button>
                  }
                />
              </DialogHeader>
              <div className="space-y-6">
                <div>
                  <label htmlFor="playroom-language" className="mb-2 block text-sm font-medium">
                    {t("Language")}
                  </label>
                  <Combobox
                    value={language === "pt-BR" ? "Português (Brasil)" : "English"}
                    onValueChange={(value) => {
                      if (value === "Português (Brasil)") {
                        changeLanguage("pt-BR");
                      } else if (value === "English") {
                        changeLanguage("en");
                      }
                    }}
                    items={["Português (Brasil)", "English"]}
                  >
                    <ComboboxInput
                      id="playroom-language"
                      aria-label={t("Language")}
                      placeholder={t("Select a language")}
                      className="h-11 w-full rounded-lg border border-input bg-background text-sm"
                      showTrigger
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>{t("No language found.")}</ComboboxEmpty>
                      <ComboboxList>
                        <ComboboxItem value="Português (Brasil)">Português (Brasil)</ComboboxItem>
                        <ComboboxItem value="English">English</ComboboxItem>
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium">{t("Appearance")}</p>
                  <ToggleGroup
                    value={[theme]}
                    onValueChange={(value) => {
                      const nextTheme = value[0];
                      if ((nextTheme === "light" || nextTheme === "dark") && nextTheme !== theme) {
                        toggleTheme();
                      }
                    }}
                    multiple={false}
                    aria-label={t("Appearance")}
                    variant="outline"
                    className="grid w-full grid-cols-2"
                  >
                    <ToggleGroupItem value="light" className="h-11 min-h-11 flex-1 justify-center gap-2">
                      <Sun className="size-4" /> {t("Light appearance")}
                    </ToggleGroupItem>
                    <ToggleGroupItem value="dark" className="justify-center gap-2">
                      <Moon className="size-4" /> {t("Dark appearance")}
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </motion.div>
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
