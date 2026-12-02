import type { Metadata } from "next";
import Link from "next/link";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "What It Takes to Replicate SQLite";
const description = "A Stanford course prototype shows how Raft keeps replicas in sync, why a read can go stale, and what changes when a transaction spans two groups.";
const paper = "https://www.scs.stanford.edu/20sp-cs244b/projects/Distributed%20SQLite.pdf";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/what-it-takes-to-replicate-sqlite" },
  openGraph: { title, description, type: "article", publishedTime: "2026-12-02", authors: ["Arun Rajan"] },
};

export default function Article() {
  return (
    <article className="journal-article sqlite-article">
      <style>{`
        .sqlite-article { max-width: 740px; }
        .sqlite-article .replicas { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
        .sqlite-article .diagram-node { padding: 12px 8px; border-radius: 8px; background: #e8f1ee; text-align: center; color: #173930; overflow-wrap: anywhere; }
        .sqlite-article .leader { background: #e3ebfa; color: #243e65; }
        .sqlite-article .diagram-node strong { display: block; }
        .sqlite-article .diagram-title { font-weight: 700; margin-bottom: 12px; }
        .sqlite-article .phase { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 12px; padding: 10px 0; border-top: 1px solid #cadbd9; }
        .sqlite-article .phase span { overflow-wrap: anywhere; }
        @media (max-width: 560px) { .sqlite-article figure { font-size: 13px; } .sqlite-article .replicas { gap: 5px; } }
      `}</style>
      <Link className="text-link" href="/blog#distributed-systems">Distributed Systems &amp; Cloud</Link>
      <h1>{title}</h1>
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · <time dateTime="2026-12-02">December 2, 2026</time> · Distributed Systems &amp; Cloud</p>

      <p>Imagine a small reservations service backed by SQLite. A customer books the last seat. The database commits the reservation, and then the machine goes down. If the service starts on another machine, where does it get the reservation from? What does it have to verify before it lets someone else book that seat?</p>
      <p>We explored questions like these in <strong>Distributed SQLite</strong>, a Spring 2020 Stanford CS244B team project I worked on as part of my Stanford certificate coursework. The paper’s authors, in order, are Arun Rajan, Ethan (Zhexin) Qiu, Esther (Cuiping) Fang, and Purva Kamat. The reservation examples below are illustrative. <a href={paper}>Read the Stanford-hosted project paper (PDF)</a>.</p>

      <h2>Replicas need to apply updates in the same order</h2>
      <p>A reservation and a cancellation can leave different results depending on which happens first. Sending both SQL statements to three machines only helps if the machines agree on the order. Our prototype used Raft to agree on a log of updates. Each replica applied committed entries in order to its own local SQLite database.</p>
      <figure>
        <div className="diagram-title">One update, three SQLite copies</div>
        <div className="diagram-node leader"><strong>Client sends an update to the leader</strong>Reserve seat 12</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="replicas">
          <div className="diagram-node leader"><strong>Leader</strong>Raft log + SQLite</div>
          <div className="diagram-node"><strong>Follower 1</strong>Raft log + SQLite</div>
          <div className="diagram-node"><strong>Follower 2</strong>Raft log + SQLite</div>
        </div>
        <figcaption>In this simplified three-node group, a new entry from the current leader’s term can commit after reaching a majority. A slower follower can apply the committed update when it catches up.</figcaption>
      </figure>
      <p>Ordering solves only part of replication. If each node evaluates <code>random()</code> independently, the same statement can still produce different data. For some nondeterministic SQL functions, the prototype evaluated the expression on the leader and replicated the resulting value. The prototype covered a limited set of expressions.</p>
      <p>A log also grows with every write. A snapshot gives a replica a starting state at a known log position. It can then apply the remaining entries. This allows old log entries to be compacted and helps a newly added node catch up without replaying the entire database history.</p>

      <h2>A read needs evidence that its answer is current</h2>
      <p>Suppose the old leader loses contact with the other two nodes. The two connected nodes can elect a new leader and accept a cancellation. A client that can still reach the old leader might see the seat as reserved because the old leader has yet to learn about the change.</p>
      <p>The prototype offered two read modes. A <strong>strong read</strong> confirmed leadership with a quorum and waited until the local database had applied the required log entries. A <strong>local read</strong> used the leader’s local state without that coordination and could return stale data. Strong reads were the default. The choice is concrete: a historical dashboard might tolerate an older view, while somebody deciding whether a seat is available needs current data.</p>

      <h2>Two groups need one transaction decision</h2>
      <p>Now move a reservation from one event to another. Say the two events live in separate Raft groups. Group A can agree to release the old seat and Group B can agree to reserve the new one. Those two independent decisions could leave the customer with neither reservation if the second operation fails.</p>
      <p>Our prototype used two-phase commit to coordinate the participants. A coordinator asked each group to prepare its part. When all groups voted yes, it could decide to commit. A no vote meant the transaction had to abort.</p>
      <figure>
        <div className="diagram-title">Move a reservation across two groups</div>
        <div className="phase"><strong>1 · Prepare</strong><span>Coordinator asks Group A to release the old seat and Group B to reserve the new seat.</span></div>
        <div className="phase"><strong>2 · Vote</strong><span>Each group tells the coordinator whether it can complete its part.</span></div>
        <div className="phase"><strong>3 · Decide</strong><span>The coordinator sends one outcome to both groups. Commit requires two yes votes.</span></div>
        <figcaption>The first two rows show the prepare phase. The final row shows the decision phase.</figcaption>
      </figure>
      <p>The difficult case comes after a group votes yes. If the coordinator disappears before the group learns the outcome, another group may already have received a commit decision. A timeout alone cannot tell the waiting group what happened. A production design needs a way to recover the decision safely, and prepared participants can remain blocked while it is unavailable. Raft replication inside each group helps recover that group’s state. The cross-group decision has its own recovery requirements.</p>

      <h2>Key Takeaways</h2>
      <ul>
        <li>Raft gives replicas an agreed order for updates. Applying those updates consistently also requires deterministic execution.</li>
        <li>A strong read needs evidence of current leadership and a database that has applied enough of the log.</li>
        <li>Snapshots provide a starting point for replica recovery and allow old log entries to be compacted.</li>
        <li>Cross-group transactions need a shared commit decision and a way to recover it after failure.</li>
      </ul>

      <h2>References</h2>
      <ul>
        <li><a href={paper}>Distributed SQLite, Spring 2020 Stanford CS244B project paper (PDF)</a></li>
        <li><a href="https://www.scs.stanford.edu/20sp-cs244b/labs/program.html">Stanford CS244B project presentations</a></li>
      </ul>
    </article>
  );
}
