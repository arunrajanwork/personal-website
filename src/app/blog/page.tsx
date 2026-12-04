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
              <h3><Link href="/blog/when-an-access-decision-changes-the-next-one">When an Access Decision Changes the Next One</Link></h3>
              <p>Two workers both see an employee with empty history. A bank-read example shows why a permission decision has to be checked again before it takes effect.</p>
              <p><Link className="text-link" href="/blog/when-an-access-decision-changes-the-next-one">Read the article</Link></p>
            </article>
            <article className="list-item">
              <p className="date">Project documented in 2017 <small>· Published <time dateTime="2026-12-03">December 3, 2026</time></small></p>
              <h3><Link href="/blog/what-to-download-before-the-network-disappears">What to Download Before the Network Disappears</Link></h3>
              <p>A Stony Brook experiment revisited. Pick pages for a short reconnect window, deliver the same bundle over two transports, and see what the client can read offline.</p>
              <p><Link className="text-link" href="/blog/what-to-download-before-the-network-disappears">Read the article</Link></p>
            </article>
            <article className="list-item">
              <p className="date">Project documented in 2017 <small>· Published <time dateTime="2026-12-03">December 3, 2026</time></small></p>
              <h3><Link href="/blog/how-a-dns-resolver-knows-which-answer-to-trust">The DNS Answer My Resolver Hadn’t Checked</Link></h3>
              <p>A DNSSEC check in my 2017 resolver verified a zone’s key. Revisiting MyDig showed what it takes to verify the address a caller actually uses.</p>
              <p><Link className="text-link" href="/blog/how-a-dns-resolver-knows-which-answer-to-trust">Read the article</Link></p>
            </article>
            <article className="list-item">
              <p className="date">Project documented in 2017 <small>· Published <time dateTime="2026-12-02">December 2, 2026</time></small></p>
              <h3><Link href="/blog/how-routers-learn-paths-from-their-neighbors">How Routers Learn Paths from Their Neighbors</Link></h3>
              <p>My six-node routing lab started with only neighbor links. Follow one update through the network and see how H1 learns that its cheapest route costs 10.</p>
              <p><Link className="text-link" href="/blog/how-routers-learn-paths-from-their-neighbors">Read the article</Link></p>
            </article>
            <article className="list-item">
              <p className="date">Project documented in 2017 <small>· Published <time dateTime="2026-12-02">December 2, 2026</time></small></p>
              <h3><Link href="/blog/what-a-file-system-trace-can-tell-you">What a File System Trace Can Tell You</Link></h3>
              <p>A tracing file system I built with Arunesh Pandey records file operations. A two-directory example shows what happens when you try to replay them.</p>
              <p><Link className="text-link" href="/blog/what-a-file-system-trace-can-tell-you">Read the article</Link></p>
            </article>
            <article className="list-item">
              <p className="date">Spring 2020 course project <small>· Published <time dateTime="2026-12-02">December 2, 2026</time></small></p>
              <h3><Link href="/blog/what-it-takes-to-replicate-sqlite">What It Takes to Replicate SQLite</Link></h3>
              <p>Our Stanford SQLite prototype could replicate a reservation. One booking shows why current reads and transactions across groups take additional work.</p>
              <p><Link className="text-link" href="/blog/what-it-takes-to-replicate-sqlite">Read the article</Link></p>
            </article>
            <article className="list-item">
              <time className="date" dateTime="2026-11-27">November 27, 2026 · Distributed systems</time>
              <h3><Link href="/blog/why-cloud-systems-separate-control-plane-and-data-plane">Why Cloud Systems Separate the Control Plane and Data Plane</Link></h3>
              <p>How local state, delegated authority and independent failure boundaries help distributed systems keep serving workloads during infrastructure failures.</p>
              <p><Link className="text-link" href="/blog/why-cloud-systems-separate-control-plane-and-data-plane">Read the article</Link></p>
            </article>
            </>
          ) : track.id === "ai-infrastructure" ? (
            <article className="list-item">
              <p className="date">Project documented in 2017 <small>· Published <time dateTime="2026-12-03">December 3, 2026</time></small></p>
              <h3><Link href="/blog/a-better-rmse-needs-the-same-test-set">A Better RMSE Needs the Same Test Set</Link></h3>
              <p>Revisiting my 2017 Spark notebook raised a question about its reported score. Which ratings did the model actually predict?</p>
              <p><Link className="text-link" href="/blog/a-better-rmse-needs-the-same-test-set">Read the article</Link></p>
            </article>
          ) : track.id === "agentic-engineering" ? (
            <article className="list-item">
              <time className="date" dateTime="2026-12-02">December 2, 2026 · Agentic Engineering</time>
              <h3><Link href="/blog/how-tool-calling-works">How Tool Calling Works</Link></h3>
              <p>When a model asks for a file’s size, who actually looks it up? Follow a Java tool call from the request to the value it returns.</p>
              <p><Link className="text-link" href="/blog/how-tool-calling-works">Read the article</Link></p>
            </article>
          ) : null}
        </section>
      ))}
    </SectionPage>
  );
}
