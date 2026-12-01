import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";
import { PageHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="shell max-w-md">
      <PageHeading eyebrow="Secure channel" title="Sign in">
        One sign-in per team, used by the team leader.
      </PageHeading>
      <LoginForm />
    </div>
  );
}
