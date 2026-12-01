import Link from "next/link";
import { PageHeading } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="shell">
      <PageHeading eyebrow="Error 404" title="Signal lost">
        This page does not exist.
      </PageHeading>
      <Link href="/" className="btn">
        Return to base
      </Link>
    </div>
  );
}
