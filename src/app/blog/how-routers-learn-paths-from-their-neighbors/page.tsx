import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "How Routers Learn Paths from Their Neighbors";
const description = "A six-node Java demo shows how local link information spreads, how Bellman–Ford finds a cheapest path, and what RIPv2 advertises instead.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/how-routers-learn-paths-from-their-neighbors" },
  openGraph: { title, description, type: "article", publishedTime: "2026-12-02", authors: ["Arun Rajan"] },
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
      <p>H1 wants to reach H2, but H1 knows only one fact about the network. It can reach R1 at cost 2. For H1 to choose a route to H2, some information about the rest of the network has to arrive through R1. What should the neighbors send, and how does H1 turn it into a route?</p>
      <p>I first explored this in a Stony Brook routing experiment documented in 2017. The original used an emulated network. The portable Java 17 rewrite keeps the six nodes and link costs, runs the exchange over local TCP sockets, and stops when the nodes learn nothing new. <a href="https://github.com/arunrajansharma/Routing-Information-Protocol-Using-Bellman-Ford-Algortihm">See the original experiment</a>.</p>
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
      <p>After three rounds, the information has reached H1. The demo stops after round four because none of the six nodes learns another link in that round.</p>
      <h2>Turn a map into a next hop</h2>
      <p>The exchange rounds discover the graph. After they finish, each node runs its own Bellman–Ford calculation. Those passes compare paths using the graph already learned. Bellman–Ford repeatedly examines each known link and asks whether reaching its far end through its near end would cost less than the best route found so far. Each improvement also tells H1 which first hop to use.</p>
      <p>Both branches to H2 start through R1. The branch through R2 costs 2 + 10 + 4 + 2 = 18. The branch through R3 costs 2 + 1 + 5 + 2 = 10. H1 therefore records a total cost of 10 and a next hop of R1. H1 only needs to send traffic to that next hop. Each router along the way can make its own forwarding decision.</p>
      <pre tabIndex={0} aria-label="Verified routing demo output"><code>{"Converged at round 4 (no changes)\nH1 -> H2: cost 10, next hop R1\nH2 -> H1: cost 10, next hop R4"}</code></pre><p>Clone the Java 17 demo and run <code>java --source 17 RoutingDemo.java</code> to see all 30 routes. The README documents the requirements, assumptions, and expected output. <a href="https://github.com/arunrajanwork/portable-rip-demo">Get the portable demo</a>.</p>
      <h2>What RIPv2 would advertise</h2>
      <p>Our demo sends a bit set of known link IDs, using a shared catalog for costs, so each node eventually builds a map and runs Bellman–Ford on it. With RIPv2, a neighbor advertises its distance to a destination. A receiver adds the cost of reaching that neighbor and compares the result with its current route. For example, H1 can compute a cost of 10 if R1 advertises a cost of 8 to H2 and reaching R1 costs 2. H1 can do that calculation without knowing the links behind R1.</p>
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
