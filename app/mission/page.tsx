import type { Metadata } from "next";
import { MissionView } from "@/components/mission/MissionView";

export const metadata: Metadata = { title: "Mission" };

export default function MissionPage() {
  return <MissionView />;
}
