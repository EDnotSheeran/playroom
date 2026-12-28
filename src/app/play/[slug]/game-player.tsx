"use client";

import Link from "next/link";
import { ArrowLeft, Expand, ExternalLink, Gamepad2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { basePath } from "@/lib/site-config";

type GamePlayerProps = {
  title: string;
  gameUrl: string;
  iconUrl: string | null;
};

export function GamePlayer({ title, gameUrl, iconUrl }: GamePlayerProps) {
  return (
    <main className="flex h-svh flex-col overflow-hidden bg-background text-foreground">
      <header className="z-10 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button asChild size="icon" variant="ghost" aria-label="Back to library">
            <Link href={basePath || "/"}>
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-muted">
            {iconUrl ? (
              // Game icons are static files discovered from public/games.
              // biome-ignore lint/a11y/useAltText: decorative game icon beside its title
              <img src={iconUrl} className="size-full object-cover" />
            ) : (
              <Gamepad2 className="size-5 text-primary" />
            )}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">{title}</h1>
            <p className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground">
              PLAYROOM ARCADE
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button asChild size="sm" variant="outline" className="hidden sm:inline-flex">
            <a href={gameUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="size-3.5" />
              Open separately
            </a>
          </Button>
          <Button
            size="sm"
            onClick={() => {
              const frame = document.getElementById("game-frame");
              if (frame instanceof HTMLIFrameElement) {
                void frame.requestFullscreen();
              }
            }}
          >
            <Expand className="size-3.5" />
            Fullscreen
          </Button>
        </div>
      </header>
      <section className="min-h-0 flex-1 bg-black">
        <iframe
          id="game-frame"
          src={gameUrl}
          title={title}
          className="size-full border-0"
          allow="autoplay; fullscreen; gamepad"
          allowFullScreen
        />
      </section>
    </main>
  );
}
