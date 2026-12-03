import type { Metadata } from "next";
import ChristmasTree from "./christmas-tree";

export const metadata: Metadata = {
  title: "ASCII Christmas Tree",
  description: "A Christmas tree made of characters, with falling snow, golden garlands, and a little Christmas magic.",
};

export default function ChristmasTreePage() {
  return <ChristmasTree />;
}
