import type { Metadata } from "next";
import { ShareView } from "../share-view";

export const metadata: Metadata = {
  title: "Shared Game Record",
  description: "View a personal game record shared from PLAYROOM.",
  robots: { index: false, follow: true },
};

export default function SharedRecordPage() {
  return <ShareView kind="record" />;
}
