import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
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
      <ArticleReadingGuide minutes={7} background="Graduate systems coursework or experience with databases and replication" />
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · Spring 2020 course project · Published <time dateTime="2026-12-02">December 2, 2026</time></p>

      <p>A customer books the last seat at a concert. SQLite saves the reservation and the service confirms it. Then the machine goes down. When another machine takes over, it needs to know the seat is already taken. And if the customer later moves the booking to another concert, the service has to give up one seat and reserve another as a single operation.</p>
      <p>Those are three different problems in the life of one booking. The service must preserve the original write, tell a reader whether it has current information, and coordinate a change that touches two databases.</p>
      <p>In Spring 2020, my team explored these boundaries in <strong>Distributed SQLite</strong>, a Stanford CS244B course project I worked on as part of my Stanford certificate coursework. The paper’s authors, in order, are Arun Rajan, Ethan (Zhexin) Qiu, Esther (Cuiping) Fang, and Purva Kamat. The booking service is an illustrative example. <a href={paper}>Read the Stanford-hosted project paper (PDF)</a>.</p>

      <h2>Save the reservation on more than one machine</h2>
      <p>Start with the original booking. If three machines keep their own SQLite databases, they need to apply conflicting updates in the same order. Consider a reservation followed by a cancellation. Reverse the two operations and the final availability can change. Agreeing on the order of the updates is part of making the copies interchangeable.</p>
      <p>Our prototype used <strong>Raft</strong> to agree on that order. A Raft group is a set of replicas that maintains one shared sequence of updates. The leader proposes an update by appending it to its log. In a three-node group, a new entry from the leader’s current term can commit once the leader and one follower have stored it. Each replica then applies committed entries in order to its own SQLite database.</p>
      <figure>
        <div className="diagram-title">A reservation reaches a majority</div>
        <div className="diagram-node leader"><strong>Client → Leader</strong>Reserve seat 12 at Concert A</div>
        <div className="down">Leader sends the log entry to both followers</div>
        <div className="replicas">
          <div className="diagram-node leader"><strong>Leader</strong>Entry stored · 1 of 2 needed</div>
          <div className="diagram-node"><strong>Follower 1</strong>Entry stored · 2 of 2 needed</div>
          <div className="diagram-node"><strong>Follower 2</strong>Still catching up</div>
        </div>
        <figcaption>Two of three replicas have stored the entry. Committing it in the Raft log and applying it to a local SQLite database are separate steps.</figcaption>
      </figure>
      <p>The same log can still produce different data if every replica evaluates an expression like <code>random()</code> for itself. For some nondeterministic SQL expressions, the prototype evaluated the expression on the leader and replicated the resulting value. That made replay consistent for the expressions it supported.</p>

      <h2>Read the booking after a leader change</h2>
      <p>Now suppose the booking is committed, and the leader loses contact with both followers. The followers can form a majority and elect a new leader. On that leader, another customer cancels a booking for seat 13. A client that still reaches the old leader might see seat 13 as reserved even though it has become available. The old leader’s SQLite file is intact. It simply hasn’t seen the cancellation. The original customer still has seat 12.</p>
      <p>The prototype’s default <strong>strong read</strong> checked that the serving leader still had the support of a quorum and waited until its SQLite database had applied entries through the required log position. Both checks matter. The quorum check addresses a leader that has lost authority. The wait addresses a current leader whose database is still catching up with its own committed log.</p>
      <p>The prototype also offered a <strong>local read</strong> that used the serving node’s local state and could return stale data. A dashboard that refreshes periodically might accept that trade-off. A booking operation still needs to enforce seat availability when it writes, since even a strong read can be followed immediately by someone else’s booking.</p>

      <h2>Bring a replacement replica up to date</h2>
      <p>Once the service can take bookings again, it still has a replica to replace. The new machine needs all the relevant booking changes, but replaying every reservation and cancellation from the beginning gets more expensive as the log grows. The prototype supported dynamic membership and used snapshots with log compaction to shorten that recovery path.</p>
      <p>Conceptually, if a snapshot represents the database through log entry 100, a new replica can install that state and start replaying at entry 101. Once the snapshot safely covers the older entries, the group can compact that portion of the log. Recovery becomes a transfer of recent database state plus the updates that followed.</p>

      <h2>Move the booking across two Raft groups</h2>
      <p>Suppose the customer later asks to move their reservation from Concert A to Concert B. If each concert lives in a different Raft group, each group can agree on the updates to its own database. But releasing the old seat first leaves the customer with nothing if the new seat is already taken. Reserving the new seat first can leave the customer with both seats if releasing the old one fails.</p>
      <p>Our prototype used <strong>two-phase commit</strong> to give the groups one outcome. During the prepare phase, a coordinator asks each group whether it can complete its part. A yes vote means the group has prepared its change and will wait for the final decision before making it permanent. During the decision phase, the coordinator can commit if every group voted yes. If a group votes no, the coordinator aborts the move.</p>
      <figure>
        <div className="diagram-title">One booking move, two participants</div>
        <div className="replicas">
          <div className="diagram-node"><strong>Group A</strong>Concert A</div>
          <div className="diagram-node leader"><strong>Coordinator</strong>One decision</div>
          <div className="diagram-node"><strong>Group B</strong>Concert B</div>
        </div>
        <div className="phase"><strong>Prepare request</strong><span>Coordinator → Group A: Release seat 12<br />Coordinator → Group B: Reserve seat 8</span></div>
        <div className="phase"><strong>Votes</strong><span>Group A → Coordinator: Yes<br />Group B → Coordinator: No, seat 8 is taken</span></div>
        <div className="phase"><strong>Final decision</strong><span>Coordinator → Both groups: Abort<br />The customer keeps seat 12 at Concert A.</span></div>
        <figcaption>This example follows the abort path. A prepared release only becomes final after a commit decision.</figcaption>
      </figure>
      <p>What if both groups vote yes and the coordinator disappears before Group A learns the outcome? Group B may already have received a commit decision. Group A cannot safely infer the outcome from a timeout. In standard two-phase commit, a prepared participant may have to wait until it can recover the decision. That is a production design concern beyond what this course prototype establishes.</p>

      <p>Follow the booking from start to finish and the responsibilities become easier to see. A Raft majority preserves the booking within one group. A strong read checks whether the answer reflects current state. Moving the booking across groups introduces a decision that both groups must be able to recover.</p>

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
