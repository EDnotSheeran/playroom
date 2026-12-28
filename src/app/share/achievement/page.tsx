import type { Metadata } from "next";
import { ShareView } from "../share-view";

export const metadata: Metadata = {
  title: "Shared Achievement",
  description: "View an achievement shared from PLAYROOM.",
  robots: { index: false, follow: true },
};

export default function SharedAchievementPage() {
  return <ShareView kind="achievement" />;
}
