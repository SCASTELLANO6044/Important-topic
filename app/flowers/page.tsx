import type { Metadata } from "next";
import Flowers from "./flowers";

export const metadata: Metadata = {
  title: "Separados no more",
  description: "A bouquet of lilies, counting the seconds until we are together. 6 December 2026, 22:00 in Budapest.",
};

export default function FlowersPage() {
  return <Flowers />;
}
