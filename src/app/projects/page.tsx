import type { Metadata } from "next";
import SectionPage from "../../components/SectionPage";
import { researchTracks } from "../../lib/site";

export const metadata: Metadata = { title: "Systems Lab", alternates: { canonical: "/projects" } };

export default function Projects() {
  return (
    <SectionPage title="Systems Lab" intro="Research-driven, hands-on experiments across three tracks, with an emphasis on reproducible results and architectural trade-offs.">
      <nav aria-label="Project tracks" className="track-nav">
        {researchTracks.map((track) => <a key={track.id} href={`#${track.id}`}>{track.title}</a>)}
      </nav>
      {researchTracks.map((track) => (
        <section className="track-section" id={track.id} key={track.id}>
          <h2>{track.title}</h2>
          <p className="section-intro">{track.description}</p>
          {track.id === "distributed-systems" ? (
            <article className="list-item">
              <p className="date">Spring 2020 · Stanford CS244B course project</p>
              <h3>Distributed SQLite</h3>
              <p>Arun Rajan, Ethan (Zhexin) Qiu, Esther (Cuiping) Fang, and Purva Kamat</p>
              <p>As part of my Stanford certificate coursework, my team built a prototype that replicated SQLite updates with Raft so the service could tolerate node failures. We used two-phase commit to coordinate transactions that spanned Raft groups. The prototype offered strong and potentially stale reads, allowed nodes to join or leave the cluster, and used snapshots to compact the replication log.</p>
              <p><a className="text-link" href="https://www.scs.stanford.edu/20sp-cs244b/projects/Distributed%20SQLite.pdf">Read the project paper (PDF)</a></p>
            </article>
          ) : null}
        </section>
      ))}
    </SectionPage>
  );
}
