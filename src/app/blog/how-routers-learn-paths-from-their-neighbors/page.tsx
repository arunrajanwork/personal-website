import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "How Routers Learn Paths from Their Neighbors";
const description = "My six-node routing lab started with only neighbor links. Follow one update through the network and see how H1 learns that its cheapest route costs 10.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/how-routers-learn-paths-from-their-neighbors" },
  openGraph: { title, description, type: "article", publishedTime: "2026-12-02", authors: ["Arun Rajan"], siteName: "Learn with Arun Rajan" },
  twitter: { card: "summary", title, description },
};

export default function Article() {
  return (
    <article className="journal-article routing-article">
      <style>{`.routing-article pre { overflow-x: auto; padding: 14px; background: #14212c; color: #eef5fa; border-radius: 8px; font: .875rem/1.65 ui-monospace, monospace; }`}</style>
      <Link className="text-link" href="/blog#distributed-systems">Distributed Systems &amp; Cloud</Link>
      <h1>{title}</h1>
      <ArticleReadingGuide minutes={4} background="Undergraduate data structures or networking" />
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · Project documented in 2017 · Published <time dateTime="2026-12-02">December 2, 2026</time></p>
      <p>In the routing lab I built at Stony Brook, getting all six nodes to start was part of the exercise. The instructions had me open six terminals and submit the port in each before any of the others timed out. When I made the Java version portable, I wanted to keep the exchange I could learn from. Starting it shouldn’t require six terminals. <a href="https://github.com/arunrajansharma/Routing-Information-Protocol-Using-Bellman-Ford-Algortihm">Original lab and run instructions</a>.</p>
      <p>The new demo starts all six nodes in one process and has them talk over local TCP sockets. The line worth following is <code>H1 -&gt; H2: cost 10, next hop R1</code>. H1 starts out knowing just the link to R1. Where did 10 come from?</p>
      <h2>Start with the links you can see</h2>
      <p>Every node starts with the links attached to it. H1 knows the link to R1. At the other end, R4 knows its link to H2. The diagram shows the full topology for reference. At the start of the demo, no node has that complete view.</p>
      <figure>
        <div className="node cp">H1 — 2 — R1</div>
        <div className="twocol">
          <section><strong>Upper branch</strong><div className="node">R1 — 10 — R2 — 4 — R4</div></section>
          <section><strong>Lower branch</strong><div className="node">R1 — 1 — R3 — 5 — R4</div></section>
        </div>
        <div className="node cp">R4 — 2 — H2</div>
        <figcaption>Both branches share R1 and R4. Each number is the cost of the link between the two adjacent nodes.</figcaption>
      </figure>
      <h2>Watch one fact travel back to H1</h2>
      <p>In each round, neighbors send the set of links they already know. Every message uses the sender’s view at the beginning of the round. A node can forward a newly learned link in the following round.</p>
      <figure>
        <div className="node cp">Round 1 · R4 → R3</div>
        <div className="node cp">Round 2 · R3 → R1</div>
        <div className="node dp">Round 3 · R1 → H1</div>
        <figcaption>One route the R4–H2 link information takes. Other neighbors exchange link information in the same rounds.</figcaption>
      </figure>
      <p>After round three, H1 knows R4 is next to H2. It already has the links it needs to connect H1 to R4. Round four tells us the exchange is done: no node learned a new link. The program then computes routes from the graph it has discovered.</p>
      <h2>Turn a map into a next hop</h2>
      <p>Start with a cost of zero to reach yourself and an unknown cost everywhere else. From H1, the link to R1 gives the first candidate at cost 2. Once R1 is reachable, the link from R1 to R3 gives another candidate at cost 3. Bellman–Ford repeats that comparison across the known links, keeping a cheaper route whenever it finds one. The algorithm runs after the exchange, so these calculation passes are separate from the four network rounds.</p>
      <p>Both branches to H2 start through R1. The branch through R2 costs 2 + 10 + 4 + 2 = 18. The branch through R3 costs 2 + 1 + 5 + 2 = 10. H1 therefore records a total cost of 10 and a next hop of R1. H1 only needs to send traffic to that next hop. A router would send the packet to R1 and let R1 choose its own next hop. This demo ends at the route table.</p>
      <pre tabIndex={0} aria-label="Verified routing demo output"><code>{"Converged at round 4 (no changes)\nH1 -> H2: cost 10, next hop R1\nH2 -> H1: cost 10, next hop R4"}</code></pre><p>Clone the Java 17 demo and run <code>java --source 17 RoutingDemo.java</code> to see all 30 routes. The README documents the requirements, assumptions, and expected output. <a href="https://github.com/arunrajanwork/portable-rip-demo">Get the portable demo</a>.</p>
      <h2>What RIPv2 would advertise</h2>
      <p>There’s one revealing difference between the lab and the protocol it was inspired by. In the lab, R1 tells H1 which links it knows. In RIPv2, R1 can instead tell H1 its distance to a destination. If R1 advertises a cost of 8 to reach H2, H1 adds its own cost of 2 to reach R1. It gets 10 without reconstructing the path behind R1. The numbers here illustrate that calculation using the lab’s weights. Standard RIP uses a bounded hop-count metric. <a href="https://www.rfc-editor.org/rfc/rfc2453">RFC 2453, RIP Version 2</a>.</p>
      <p>The portable demo uses a fixed graph and only adds newly learned information. Its convergence result tells us how quickly knowledge spreads in that setting. A real routing protocol also has to withdraw stale routes, and that makes a link failure a different experiment.</p>
      <h2>Key Takeaways</h2>
      <ul><li>Nodes can build a shared view by repeatedly sharing what they know with immediate neighbors.</li><li>Bellman–Ford turns link costs into a best-known path and a next hop.</li><li>A route advertisement can expose a destination distance without exposing every link behind that distance.</li></ul>
      <h2>References</h2>
      <ul>
        <li><a href="https://github.com/arunrajansharma/Routing-Information-Protocol-Using-Bellman-Ford-Algortihm">Original Stony Brook routing experiment</a></li>
        <li><a href="https://github.com/arunrajanwork/portable-rip-demo">Portable Java 17 demo</a></li>
        <li><a href="https://www.rfc-editor.org/rfc/rfc2453">RFC 2453, RIP Version 2</a></li>
      </ul>
    </article>
  );
}
