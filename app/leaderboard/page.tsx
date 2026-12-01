import type { Metadata } from "next";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import { PageHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Leaderboard" };

export default function LeaderboardPage() {
  return (
    <div className="shell max-w-4xl">
      <PageHeading eyebrow="Round 01 / Operation: Black Box" title="Leaderboard">
        Scores appear after organisers approve them. Equal scores are ranked by earlier submission.
      </PageHeading>
      <LeaderboardTable />
    </div>
  );
}
