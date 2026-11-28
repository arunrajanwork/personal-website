import type { Metadata } from "next";
import Link from "next/link";
import { github, linkedin, researchTracks, siteUrl } from "../lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Arun Rajan",
  url: siteUrl,
  jobTitle: "Principal Member of Technical Staff",
  worksFor: { "@type": "Organization", name: "Oracle" },
  sameAs: [linkedin, github],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <section className="hero">
        <div>
          <p className="eyebrow">A personal engineering journal</p>
          <h1>Learning<br />by <em>building.</em></h1>
          <p className="hero-copy">Exploring distributed systems, AI infrastructure, and the evolving role of software engineers who design, direct, and verify AI agents through research and hands-on experiments.</p>
          <div className="actions">
            <Link className="primary-button" href="/projects">Explore the Systems Lab</Link>
            <Link className="text-link" href="/blog">Read the journal</Link>
          </div>
        </div>
        <aside className="profile-card">
          <div className="profile-mark" aria-hidden="true">ar.</div>
          <h2>Arun Rajan</h2>
          <p>Principal Member of Technical Staff at Oracle, working on the AI Data Platform.</p>
          <p className="muted">Previously at VMware. Interested in how reliable, large-scale systems are designed and operated.</p>
          <div className="profile-links">
            <a href={linkedin}>LinkedIn</a>
            <a href={github}>GitHub</a>
            <Link href="/experience">Experience</Link>
          </div>
        </aside>
      </section>
      <section className="section-block" aria-labelledby="tracks-title">
        <div className="section-heading">
          <div><p className="eyebrow">Research &amp; experiments</p><h2 id="tracks-title">Three tracks of inquiry</h2></div>
        </div>
        <p className="section-intro">Each track connects technical writing with hands-on research, reproducible experiments, and the architectural trade-offs behind real systems.</p>
        <div className="project-grid research-grid">
          {researchTracks.map((track) => (
            <article className="project-card track-card" key={track.id}>
              <h3>{track.title}</h3>
              <p>{track.description}</p>
              <ul className="track-topics">{track.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
              <div className="track-links">
                <Link href={`/blog#${track.id}`}>Writing</Link>
                <Link href={`/projects#${track.id}`}>Projects</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="section-block journal-row">
        <div>
          <p className="eyebrow">Writing</p>
          <h2>Notes from the workbench</h2>
          <p className="section-intro">Explore architecture, failure modes, AI systems, and the changing practice of software engineering.</p>
        </div>
        <Link className="text-link" href="/blog/why-cloud-systems-separate-control-plane-and-data-plane">Read the latest article</Link>
      </section>
    </>
  );
}
