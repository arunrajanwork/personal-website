import type { Metadata } from "next";
import Link from "next/link";
import SectionPage from "../../components/SectionPage";
import { researchTracks } from "../../lib/site";

export const metadata: Metadata = { title: "Writing", alternates: { canonical: "/blog" } };

export default function Blog() {
  return (
    <SectionPage title="Writing" intro="Research notes and technical articles across distributed systems, AI infrastructure, and agentic engineering.">
      <nav aria-label="Writing tracks" className="track-nav">
        {researchTracks.map((track) => <a key={track.id} href={`#${track.id}`}>{track.title}</a>)}
      </nav>
      {researchTracks.map((track) => (
        <section className="track-section" id={track.id} key={track.id}>
          <h2>{track.title}</h2>
          <p className="section-intro">{track.description}</p>
          {track.id === "distributed-systems" && (
            <p className="muted">The journal revisits earlier systems projects alongside new writing. Project dates identify the original work.</p>
          )}
          {track.id === "distributed-systems" ? (
            <>
            <article className="list-item">
              <p className="date">Project documented in 2017 <small>· Published <time dateTime="2026-12-03">December 3, 2026</time></small></p>
              <h3><Link href="/blog/how-a-dns-resolver-knows-which-answer-to-trust">The DNS Answer My Resolver Hadn’t Checked</Link></h3>
              <p>A DNSSEC check in my 2017 resolver verified a zone’s key. Revisiting MyDig showed what it takes to verify the address a caller actually uses.</p>
              <p><Link className="text-link" href="/blog/how-a-dns-resolver-knows-which-answer-to-trust">Read the article</Link></p>
            </article>
            <article className="list-item">
              <p className="date">Project documented in 2017 <small>· Published <time dateTime="2026-12-02">December 2, 2026</time></small></p>
              <h3><Link href="/blog/how-routers-learn-paths-from-their-neighbors">How Routers Learn Paths from Their Neighbors</Link></h3>
              <p>A six-node Java demo shows how local link information spreads, how Bellman–Ford finds a cheapest path, and what RIPv2 advertises instead.</p>
              <p><Link className="text-link" href="/blog/how-routers-learn-paths-from-their-neighbors">Read the article</Link></p>
            </article>
            <article className="list-item">
              <p className="date">Project documented in 2017 <small>· Published <time dateTime="2026-12-02">December 2, 2026</time></small></p>
              <h3><Link href="/blog/what-a-file-system-trace-can-tell-you">What a File System Trace Can Tell You</Link></h3>
              <p>A tracing file system records what an application did. Replaying the trace exposes how much the outcome depends on the state it started with.</p>
              <p><Link className="text-link" href="/blog/what-a-file-system-trace-can-tell-you">Read the article</Link></p>
            </article>
            <article className="list-item">
              <p className="date">Spring 2020 course project <small>· Published <time dateTime="2026-12-02">December 2, 2026</time></small></p>
              <h3><Link href="/blog/what-it-takes-to-replicate-sqlite">What It Takes to Replicate SQLite</Link></h3>
              <p>A Stanford course prototype shows how Raft keeps replicas in sync, why a read can go stale, and what changes when a transaction spans two groups.</p>
              <p><Link className="text-link" href="/blog/what-it-takes-to-replicate-sqlite">Read the article</Link></p>
            </article>
            <article className="list-item">
              <time className="date" dateTime="2026-11-27">November 27, 2026 · Distributed systems</time>
              <h3><Link href="/blog/why-cloud-systems-separate-control-plane-and-data-plane">Why Cloud Systems Separate the Control Plane and Data Plane</Link></h3>
              <p>How local state, delegated authority and independent failure boundaries help distributed systems keep serving workloads during infrastructure failures.</p>
              <p><Link className="text-link" href="/blog/why-cloud-systems-separate-control-plane-and-data-plane">Read the article</Link></p>
            </article>
            </>
          ) : track.id === "agentic-engineering" ? (
            <article className="list-item">
              <time className="date" dateTime="2026-12-02">December 2, 2026 · Agentic Engineering</time>
              <h3><Link href="/blog/how-tool-calling-works">How Tool Calling Works</Link></h3>
              <p>Follow one object lookup from a model’s request to a Java function and back. Along the way, see what the application has to validate and what the call ID is for.</p>
              <p><Link className="text-link" href="/blog/how-tool-calling-works">Read the article</Link></p>
            </article>
          ) : null}
        </section>
      ))}
    </SectionPage>
  );
}
