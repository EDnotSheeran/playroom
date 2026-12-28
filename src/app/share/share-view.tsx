"use client";

import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import games from "@/data/games.json";
import type { Game } from "@/lib/games";
import { withBasePath } from "@/lib/site-config";

type ShareKind = "achievement" | "record";
type ShareData = {
  game: Game;
  achievement?: NonNullable<Game["achievements"]>[number];
  score?: number;
  best?: number;
};

const catalog = games as Game[];

export function ShareView({ kind }: { kind: ShareKind }) {
  const [data, setData] = useState<ShareData | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "invalid">("loading");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("game") ?? "";
    const game = catalog.find((item) => item.slug === slug);
    if (!game) {
      setStatus("invalid");
      return;
    }

    if (kind === "achievement") {
      const id = params.get("achievement") ?? "";
      const achievement = game.achievements?.find((item) => item.id === id);
      if (!achievement) {
        setStatus("invalid");
        return;
      }
      setData({ game, achievement });
      setStatus("ready");
      return;
    }

    const score = Number(params.get("score"));
    const best = Number(params.get("best") ?? score);
    if (!Number.isSafeInteger(score) || score < 0 || score > 1_000_000_000 ||
        !Number.isSafeInteger(best) || best < score || best > 1_000_000_000) {
      setStatus("invalid");
      return;
    }
    setData({ game, score, best });
    setStatus("ready");
  }, [kind]);

  const share = async () => {
    const url = window.location.href;
    const title = kind === "achievement"
      ? `${data?.achievement?.title} — PLAYROOM`
      : `${data?.game.title} record — PLAYROOM`;
    const text = kind === "achievement"
      ? `I unlocked ${data?.achievement?.title} in ${data?.game.title}!`
      : `My ${data?.game.title} score: ${data?.score?.toLocaleString()}!`;

    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
      } else {
        await navigator.clipboard.writeText(url);
        setFeedback("Link copied to clipboard.");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        setFeedback("Could not share this link. Try copying the URL from your browser.");
      }
    }
  };

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-10 text-foreground">
      <section className="w-full max-w-lg">
        <a href={withBasePath("/")} className="mb-8 inline-flex items-center gap-2 rounded-md text-sm font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
          <img src={withBasePath("/icon.svg")} alt="" className="size-8 rounded-lg" />
          PLAYROOM
        </a>
        {status === "loading" ? (
          <Card role="status" aria-label="Loading shared content" aria-busy="true" className="gap-5 rounded-2xl border-border bg-card p-6 shadow-xl sm:p-8">
            <div className="space-y-3">
              <Skeleton className="mx-auto size-16 rounded-2xl" />
              <Skeleton className="mx-auto h-3 w-36" />
              <Skeleton className="mx-auto h-7 w-3/4" />
              <Skeleton className="mx-auto h-4 w-1/2" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-11 w-full rounded-lg" />
              <Skeleton className="h-11 w-full rounded-lg" />
            </div>
          </Card>
        ) : status === "invalid" || !data ? (
          <Card className="rounded-2xl border-border bg-card p-6 text-center shadow-xl sm:p-8">
            <Alert variant="destructive" className="text-left">
              <AlertTitle>This share link is invalid.</AlertTitle>
              <AlertDescription>
                The game or shared details could not be found in PLAYROOM.
              </AlertDescription>
            </Alert>
            <Button render={<a href={withBasePath("/")} />} className="mt-6 w-full">
              Explore games
            </Button>
          </Card>
        ) : (
          <Card className="gap-0 rounded-2xl border-border bg-card p-0 shadow-xl">
            <div className="bg-[#171A19] px-6 py-8 text-center text-white">
              <div className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-[#B6F34A] text-3xl text-[#171A19]">
                {kind === "achievement" ? "🏆" : "★"}
              </div>
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#B6F34A]">
                {kind === "achievement" ? "ACHIEVEMENT UNLOCKED" : "PERSONAL RECORD"}
              </p>
              <h1 className="mt-3 text-2xl font-bold tracking-tight">
                {kind === "achievement" ? data.achievement?.title : data.game.title}
              </h1>
              <p className="mt-2 text-sm text-white/65">{data.game.title} · PLAYROOM</p>
              {kind === "achievement" ? (
                <p className="mx-auto mt-4 max-w-xs text-sm text-white/85">{data.achievement?.description}</p>
              ) : (
                <div className="mt-5">
                  <p className="font-mono text-[10px] tracking-widest text-white/55">SCORE</p>
                  <p className="mt-1 text-4xl font-bold tabular-nums text-[#B6F34A]">{data.score?.toLocaleString()}</p>
                  <p className="mt-3 text-xs text-white/60">Personal best: {data.best?.toLocaleString()}</p>
                </div>
              )}
            </div>
            <CardContent className="space-y-3 p-5">
              <p className="text-center text-xs text-muted-foreground">
                Shared by a player. PLAYROOM does not independently verify this result.
              </p>
              <Button render={<a href={withBasePath(`/play/${data.game.slug}/`)} />} className="min-h-11 w-full">
                Play {data.game.title}
              </Button>
              <Button type="button" variant="outline" onClick={share} className="min-h-11 w-full">
                Share this {kind}
              </Button>
              {feedback && <p role="status" aria-live="polite" className="text-center text-xs text-muted-foreground">{feedback}</p>}
            </CardContent>
          </Card>
        )}
      </section>
    </main>
  );
}
