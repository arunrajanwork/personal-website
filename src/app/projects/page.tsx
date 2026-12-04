import type { Metadata } from "next";
import Link from "next/link";
import SectionPage from "../../components/SectionPage";
import { github, researchTracks } from "../../lib/site";

export const metadata: Metadata = { title: "Systems Lab", alternates: { canonical: "/projects" } };

const projects = [
  {
    track: "distributed-systems",
    title: "Java Routing Demo",
    description: "Watch six nodes exchange link information over TCP, then use Bellman–Ford to compute route costs and next hops.",
    repository: "portable-rip-demo",
    article: "/blog/how-routers-learn-paths-from-their-neighbors",
  },
  {
    track: "distributed-systems",
    title: "MyDig DNSSEC Resolver",
    description: "Follow a live DNS lookup from a root server to an authoritative answer, then verify the chain of trust locally.",
    repository: "dnssec-validation-demo",
    article: "/blog/how-a-dns-resolver-knows-which-answer-to-trust",
  },
  {
    track: "distributed-systems",
    title: "History-Based Policy Evaluation",
    description: "Run two competing access requests and see why one worker has to recheck its decision after the other commits.",
    repository: "history-based-policy-demo",
    article: "/blog/when-an-access-decision-changes-the-next-one",
  },
  {
    track: "distributed-systems",
    title: "Intermittent-Network Bundling",
    description: "Select pages from synthetic browsing history, deliver the same bundle over HTTP and WebSocket, and inspect the offline cache.",
    repository: "intermittent-network-bundling-demo",
    article: "/blog/what-to-download-before-the-network-disappears",
  },
  {
    track: "ai-infrastructure",
    title: "Spark ALS Evaluation",
    description: "Train a small recommender in Spark and compare its error and prediction coverage with a training-mean baseline.",
    repository: "spark-als-evaluation-demo",
    article: "/blog/a-better-rmse-needs-the-same-test-set",
  },
];

export default function Projects() {
  return (
    <SectionPage title="Systems Lab" intro="Research-driven, hands-on experiments across three tracks, with an emphasis on reproducible results and architectural trade-offs.">
      <nav aria-label="Project tracks" className="track-nav">
        {researchTracks.map((track) => <a key={track.id} href={`#${track.id}`}>{track.title}</a>)}
      </nav>
      {researchTracks.map((track) => {
        const trackProjects = projects.filter((project) => project.track === track.id);
        return (
          <section className="track-section" id={track.id} key={track.id}>
            <h2>{track.title}</h2>
            <p className="section-intro">{track.description}</p>
            {trackProjects.length > 0 && (
              <div className="project-grid">
                {trackProjects.map((project) => (
                  <article className="project-card track-card" key={project.repository}>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <div className="track-links">
                      <a href={`${github}/${project.repository}`} aria-label={`${project.title} on GitHub`}>View on GitHub</a>
                      <Link href={project.article} aria-label={`Read the article about ${project.title}`}>Read the article</Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </SectionPage>
  );
}
