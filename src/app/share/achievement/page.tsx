import type { Metadata } from "next";
import { ShareView } from "../share-view";

const socialImage = "https://ednotsheeran.github.io/playroom/brand/playroom-cover.svg";

export const metadata: Metadata = {
  title: "Shared Achievement",
  description: "View an achievement shared from PLAYROOM.",
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    title: "Shared Achievement | PLAYROOM",
    description: "An achievement shared from the PLAYROOM arcade.",
    images: [{ url: socialImage, width: 1200, height: 630, alt: "PLAYROOM — Your Personal Arcade" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shared Achievement | PLAYROOM",
    description: "An achievement shared from the PLAYROOM arcade.",
    images: [socialImage],
  },
};

export default function SharedAchievementPage() {
  return <ShareView kind="achievement" />;
}
