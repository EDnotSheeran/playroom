"use client";

import { useEffect, useState } from "react";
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
        <a href={withBasePath("/")} className="mb-8 inline-flex items-center gap-2 text-sm font-semibold tracking-tight">
          <img src={withBasePath("/icon.svg")} alt="" className="size-8 rounded-lg" />
          PLAYROOM
        </a>
        {status === "loading" ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">Loading shared content…</div>
        ) : status === "invalid" || !data ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <h1 className="text-xl font-semibold">This share link is invalid.</h1>
            <p className="mt-2 text-sm text-muted-foreground">The game or shared details could not be found in PLAYROOM.</p>
            <a href={withBasePath("/")} className="mt-6 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Explore games</a>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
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
            <div className="space-y-3 p-5">
              <p className="text-center text-xs text-muted-foreground">
                Shared by a player. PLAYROOM does not independently verify this result.
              </p>
              <a href={withBasePath(`/play/${data.game.slug}/`)} className="flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
                Play {data.game.title}
              </a>
              <button type="button" onClick={share} className="flex min-h-11 w-full items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold transition-colors hover:bg-muted">
                Share this {kind}
              </button>
              {feedback && <p role="status" className="text-center text-xs text-muted-foreground">{feedback}</p>}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
