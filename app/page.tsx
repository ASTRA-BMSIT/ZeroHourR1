import Image from "next/image";
import Link from "next/link";
import { RoundClock } from "@/components/RoundClock";

const FACTS = [
  ["Mission date", "03 December 2026"],
  ["Venue", "BMSIT&M · Bengaluru"],
  ["Prize pool", "₹14,000"],
  ["Team size", "3–4"],
];

const STEPS = [
  ["Sign in", "The team leader signs in with the registered email. The password is the leader's USN."],
  ["Investigate", "When the round opens, read the case brief and download the mission records."],
  ["Submit", "Upload your report as a .docx file. You can replace it until submissions close."],
  ["Standings", "Reports are evaluated and checked by organisers before scores appear."],
];

export default function HomePage() {
  return (
    <div className="shell space-y-16">
      <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="eyebrow">ASTRA Club presents / Round 01 · Operation: Black Box</p>
          <h1 className="mt-4 text-6xl font-extrabold sm:text-8xl">
            Astra:
            <br />
            <span className="text-accent">Zero</span> Hour<span className="text-accent">.</span>
          </h1>
          <p className="mt-4 font-display text-xl font-bold uppercase tracking-wider">
            The drone came back. The explanation didn’t.
          </p>
          <p className="mt-3 max-w-xl text-ink-2">
            This is the Round 01 portal for registered teams: read the brief, submit your
            investigation report and follow the leaderboard.
          </p>
          <div className="mt-7 flex flex-wrap gap-4">
            <Link href="/mission" className="btn">
              Enter mission <span aria-hidden>↗</span>
            </Link>
            <Link href="/leaderboard" className="btn btn-ghost">
              View leaderboard
            </Link>
          </div>
        </div>
        <div className="space-y-4">
          <Image
            src="/images/ghatak-drone.webp"
            alt="GHATAK rescue drone"
            width={857}
            height={393}
            priority
            className="h-auto w-full"
          />
          <RoundClock />
        </div>
      </section>

      <dl className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {FACTS.map(([term, value]) => (
          <div key={term} className="bg-bg-2 px-4 py-4">
            <dt className="eyebrow">{term}</dt>
            <dd className="mt-1 font-mono font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Round 01 / The GHATAK incident</p>
          <h2 className="mt-2 text-4xl">
            Think clearly.
            <br />
            Prove what you find<span className="text-accent">.</span>
          </h2>
        </div>
        <div className="panel">
          <p className="text-ink-2">
            GHATAK, an autonomous rescue drone, was deployed on a fictional disaster-response
            mission. It deviated from its assigned route, recorded unusual operational readings and
            lost communication with the ground station. It was recovered, but its records contain
            anomalies.
          </p>
          <p className="eyebrow mt-4 text-accent-hi">Mission objective</p>
          <p className="mt-1">
            Reconstruct the incident, identify the primary technical fault and justify your
            conclusion with evidence from the mission records.
          </p>
        </div>
      </section>

      <section>
        <p className="eyebrow">Procedure</p>
        <h2 className="mt-2 text-3xl">How Round 01 works</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], index) => (
            <li key={title} className="panel">
              <p className="font-mono text-2xl font-semibold text-accent">0{index + 1}</p>
              <h3 className="mt-2 text-xl">{title}</h3>
              <p className="mt-1 text-ink-2">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
