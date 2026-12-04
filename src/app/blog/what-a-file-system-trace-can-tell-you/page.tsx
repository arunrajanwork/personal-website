import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "What a File System Trace Can Tell You";
const description = "A tracing file system records what an application did. Replaying the trace exposes how much the outcome depends on the state it started with.";
const project = "https://github.com/arunrajansharma/trfs---A-tracing-file-System-";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/what-a-file-system-trace-can-tell-you" },
  openGraph: { title, description, type: "article", publishedTime: "2026-12-02", authors: ["Arun Rajan"] },
};

export default function Article() {
  return (
    <article className="journal-article">
      <Link className="text-link" href="/blog#distributed-systems">Distributed Systems &amp; Cloud</Link>
      <h1>{title}</h1>
      <ArticleReadingGuide minutes={4} background="Undergraduate operating systems or basic Linux familiarity" />
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · Project documented in 2017 · Published <time dateTime="2026-12-02">December 2, 2026</time></p>

      <p>A trace records an application trying to create a directory called <code>reports</code>. Replay that operation in an empty, writable directory and it succeeds. Replay it where <code>reports</code> already exists and it fails. Both runs issue the same operation. The difference is what was already on disk.</p>
      <p>That distinction makes a tracing file system an interesting systems project. A trace can explain what an application tried to do. To reproduce the outcome, you also need to know the state the operation ran against.</p>
      <p>Arunesh Pandey and I explored this in <strong>trfs</strong>, a Linux tracing file system project. We built a layer that recorded selected file system operations and a user-space tool called <code>treplay</code> that replayed recorded activity. The examples here illustrate the design. The public repository contains the project notes, and the original implementation is unavailable there. <a href={project}>Read the original trfs project notes</a>.</p>

      <h2>Follow one operation down the stack</h2>
      <p>When the application calls <code>mkdir("reports")</code>, Linux routes the request through its Virtual File System, or VFS. The VFS gives programs a common interface for file operations across different file systems. On a mount using <code>trfs</code>, the request passes through the tracing layer to the backing file system, which creates the directory if the operation succeeds.</p>
      <figure>
        <div className="node cp">Application calls mkdir</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node cp">Linux VFS routes the request</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node cp">trfs observes the operation</div>
        <div className="twocol">
          <section>
            <strong>Operation path</strong>
            <div className="down" aria-hidden="true">↓</div>
            <div className="node dp">Backing file system handles mkdir</div>
          </section>
          <section>
            <strong>Trace path</strong>
            <div className="down" aria-hidden="true">↓</div>
            <div className="node">Trace file records selected activity</div>
            <div className="down" aria-hidden="true">↓</div>
            <div className="node">treplay reads it later</div>
          </section>
        </div>
        <figcaption>The request continues to the backing file system. Recorded activity takes a separate path through the trace file.</figcaption>
      </figure>
      <p>The prototype supported operations including directory creation, file opens, reads, and writes. A companion utility used a bitmap to control what the layer recorded. You could turn off read tracing and keep recording directory creation. Reads would still run. They would simply leave no record in that trace.</p>

      <h2>Replay depends on the destination</h2>
      <p>Now take that recorded directory creation and replay it against two destinations. Assume both parent directories are writable. In the first, <code>reports</code> is absent. In the second, a directory with that name is already present.</p>
      <figure>
        <div className="node cp">Same recorded operation · mkdir("reports")</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="twocol">
          <section>
            <strong>reports is absent</strong>
            <div className="node dp">Creates the directory</div>
          </section>
          <section>
            <strong>reports already exists</strong>
            <div className="node bad">Fails with EEXIST</div>
          </section>
        </div>
        <figcaption>Illustrative replay outcomes for the same operation against two starting states.</figcaption>
      </figure>
      <p>If you see <code>EEXIST</code> during replay, the error describes the replay destination. It tells you little about the original run unless the trace also recorded the original result or you know how that destination was initialized. Order matters too. Replaying a deletion before a creation can change what the creation encounters, even if both operations are present in the trace.</p>

      <h2>Choose what the trace needs to answer</h2>
      <p>For diagnosis, the operation, path, and outcome may be enough to explain why a directory creation failed. Replaying a write faithfully can require much more, such as the offset, the data written, and any earlier operations that established the file’s state. Recording payloads increases trace volume and can capture sensitive data. Replaying recorded operations can also modify the destination, so a scratch directory is a useful place to run the experiment.</p>
      <p>The design question is which details you need for the investigation. A compact trace can answer “What did this application try?” Reproducing the effect requires a record and a starting state that together explain the operation’s result.</p>

      <h2>Key Takeaways</h2>
      <ul>
        <li>A tracing layer can observe operations at the file system boundary while the backing file system performs them.</li>
        <li>Selective tracing controls what gets recorded. All forwarded operations can still affect the file system.</li>
        <li>Replay depends on the recorded details, operation order, and the destination’s starting state.</li>
      </ul>

      <h2>References</h2>
      <ul><li><a href={project}>trfs project notes, Arunesh Pandey and Arun Rajan</a></li></ul>
    </article>
  );
}
