import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "What to Download Before the Network Disappears";
const description = "A Stony Brook experiment revisited. Pick pages for a short reconnect window, deliver the same bundle over two transports, and see what the client can read offline.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/what-to-download-before-the-network-disappears" },
  openGraph: { title, description, type: "article", publishedTime: "2026-12-03", authors: ["Arun Rajan"], siteName: "Learn with Arun Rajan" },
  twitter: { card: "summary", title, description },
};

export default function Article() {
  return (
    <article className="journal-article legacy-article">
      <style>{`
        .legacy-article { max-width: 760px; }
        .legacy-article .legacy-output { overflow-x: auto; padding: 14px; background: #14212c; color: #eef5fa; border-radius: 8px; font: .875rem/1.65 ui-monospace, monospace; }
        .legacy-article .legacy-table { overflow-x: auto; }
        .legacy-article .sequence-list { padding-left: 1.5em; margin: 0; }
        @media (max-width: 560px) { .legacy-article figure { font-size: 13px; } .legacy-article .twocol { flex-direction: column; } }
      `}</style>
      <Link className="text-link" href="/blog#distributed-systems">Distributed Systems &amp; Cloud</Link>
      <h1>{title}</h1>
      <ArticleReadingGuide minutes={6} background="Introductory programming or basic HTTP" />
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · Project documented in 2017 · Published <time dateTime="2026-12-03">December 3, 2026</time></p>
      <p>A phone reconnects on a train platform. It has enough time to download something, then it will lose the network again. Should it fetch a timetable it has opened three times this morning, a campus map it has opened twice, or a cafeteria page it visited once? When the phone is offline and the user opens one of those pages, the choice becomes visible. Either it’s already in the cache or there’s nowhere to get it.</p>
      <p>Farhaan Jalia, Amit Gupta, and I worked on this problem in a Stony Brook project. We built a server that used a client’s browsing history to select pages and package them for an Android client. There were two distinct questions in that project. Which pages were worth putting in the bundle? How much of the available connection would it take to deliver them?</p>
      <h2>The bundle is a prediction</h2>
      <p>In the portable demo I use a history we can inspect. Three visits to the timetable, two to the map, one to the cafeteria. The bundle build step chooses the first two by visit count, using the most recent visit to break a tie. The demo packages two small text files in a ZIP. The fixed rule makes it possible to explain why a given page ended up in the archive.</p>
      <figure><div className="node cp">Rank earlier visits · choose the timetable and map</div><div className="down" aria-hidden="true">↓</div><div className="node">Deliver one ZIP bundle during the reconnect window</div><div className="down" aria-hidden="true">↓</div><div className="twocol"><section><strong>Offline request for timetable</strong><div className="node dp">Cache hit</div></section><section><strong>Offline request for cafeteria</strong><div className="node bad">Cache miss</div></section></div><figcaption>After disconnecting, the client can only read the pages in the saved bundle.</figcaption></figure>
      <p>The offline results are the point of the experiment:</p>
      <pre className="legacy-output" tabIndex={0}><code>{"HIT train-times: Next train leaves at 08:20.\nMISS cafeteria"}</code></pre>
      <p>The missed page is a useful check. The bundle didn’t turn the entire site into an offline site. It made a particular bet about the next request. Bundling more pages may improve the hit rate. A larger bundle takes longer to deliver during a short reconnect. To compare ranking strategies fairly, replay the same future visits and measure the useful bytes available at disconnect, as well as the pages you fetched and never opened.</p>
      <h2>Measure the window you actually care about</h2>
      <p>The original team compared a WebSocket reconnect that triggered a server push with an HTTP client that sent a GET. The new demo uses the same ZIP bytes for both workflows, and it checks byte equality after every run. It starts each trial immediately before opening a connection and stops when the full file arrives.</p>
      <figure><div className="node cp">Start the timer before opening a new connection</div><div className="twocol"><section><strong>HTTP</strong><div className="node">Send a GET and read the response</div></section><section><strong>WebSocket</strong><div className="node">Complete the handshake and receive the server’s binary message</div></section></div><div className="down" aria-hidden="true">↓</div><div className="node dp">Stop when the full ZIP reaches the client</div><figcaption>Both measurements include connection setup and all the ZIP bytes. History collection and bundle creation happen earlier.</figcaption></figure>
      <p>That boundary matters. Preparing the bundle or uploading a history would make the measurement about a different workflow. Reusing an HTTP connection would also change the question. Here I opened a new connection each time because the original experiment was about reconnecting.</p>
      <p>In the recorded loopback run, every trial moved the same 300-byte ZIP. Millisecond timings on one machine say very little about a phone coming back online under variable latency, bandwidth, or packet loss. The thing I can verify in this version is the delivery and cache path, and exactly which work the timing includes.</p>
      <h2>Run the demo</h2><p>Use the setup steps in the project README, then run the example from the project directory.</p><pre className="legacy-output" tabIndex={0}><code>{"pnpm install --frozen-lockfile\npython bundle.py build pages.zip\npnpm demo pages.zip cached.zip\npython bundle.py read cached.zip train-times\npython bundle.py read cached.zip cafeteria"}</code></pre><p><a href="https://github.com/arunrajanwork/intermittent-network-bundling-demo">Source and setup instructions</a>.</p><h2>Key Takeaways</h2>
      <ul><li>Decide which pages are worth prefetching before choosing a transport.</li><li>A cache hit is only useful if the relevant bytes arrive before the connection is lost.</li><li>A reconnect benchmark needs a clear start and finish, comparable payloads, and a description of the network it ran on.</li></ul>
      <h2>References</h2>
      <ul><li><a href="https://github.com/arunrajansharma/History-aware-proactive-data-bundling-systems-for-intermittent-networks">Original project by Arun Rajan, Farhaan Jalia, and Amit Gupta</a></li><li><a href="https://sites.cs.ucsb.edu/~almeroth/papers/140.pdf">Holman, Harras, Almeroth, and Lam, IEEE SECON 2006</a></li></ul>
    </article>
  );
}
