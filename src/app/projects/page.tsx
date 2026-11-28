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
          <div className="project-grid">
            {track.projects.map((project) => (
              <article key={project.title} className="project-card">
                <span className="status">Planned</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <small>{project.topics}</small>
              </article>
            ))}
          </div>
        </section>
      ))}
    </SectionPage>
  );
}
