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
          {track.id === "distributed-systems" ? (
            <article className="list-item">
              <time className="date" dateTime="2026-11-27">November 27, 2026 · Distributed systems</time>
              <h3><Link href="/blog/why-cloud-systems-separate-control-plane-and-data-plane">Why Cloud Systems Separate the Control Plane and Data Plane</Link></h3>
              <p>How local state, delegated authority and independent failure boundaries help distributed systems keep serving workloads during infrastructure failures.</p>
              <p><Link className="text-link" href="/blog/why-cloud-systems-separate-control-plane-and-data-plane">Read the article</Link></p>
            </article>
          ) : (
            <article className="list-item">
              <span className="status">Planned</span>
              <h3>{track.plannedArticle}</h3>
              <p>Topics under investigation: {track.topics.join(" · ")}.</p>
            </article>
          )}
        </section>
      ))}
    </SectionPage>
  );
}
