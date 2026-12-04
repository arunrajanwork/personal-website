import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "When an Access Decision Changes the Next One";
const description = "Two workers both see an employee with empty history. A bank-read example shows why a permission decision has to be checked again before it takes effect.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/when-an-access-decision-changes-the-next-one" },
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
      <ArticleReadingGuide minutes={6} background="Introductory programming" />
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · Project documented in 2017 · Published <time dateTime="2026-12-03">December 3, 2026</time></p>
      <p>The rule in the access-control project Arunesh Pandey and I built at Stony Brook was easy to explain with one request. It took two overlapping requests to see what made it hard. An employee can read records from either bank the first time. Once they have read from one, they can keep reading from that bank. A request to read from the other bank should be denied.</p>
      <p>An ordinary authorization check might ask whether the caller has the right role. Here the answer also depends on what the system has already allowed. A successful request changes the state against which the next request will be evaluated.</p>
      <h2>Run the rule in order</h2>
      <p>Give the employee an empty history. Ask for Bank A first. The first read goes through, and Bank A is recorded in the employee’s history. Reading Bank A again is allowed. Reading Bank B is denied.</p>
      <figure><div className="node cp">No bank recorded → First read of Bank A is permitted</div><div className="down" aria-hidden="true">↓</div><div className="node">History is now bound to Bank A</div><div className="twocol"><section><strong>Read Bank A again</strong><div className="node dp">Permit</div></section><section><strong>Read Bank B</strong><div className="node bad">Deny</div></section></div><figcaption>The first grant changes the state that later requests are evaluated against.</figcaption></figure>
      <p>The policy’s input includes the selected bank and the employee’s current history. The important bit is what happens after a permit. The system has to record the bank as part of granting the first read. If it granted access and left the history empty, the next request would see a clean slate.</p>
      <h2>Let both workers read before either can write</h2>
      <p>Now send the requests together. One worker wants to read Bank A. The other wants Bank B. Both fetch the employee’s history before either records a decision. They have each received a perfectly accurate snapshot, but it is the same snapshot. Both see empty history. The policy evaluation on its own returns permit twice. In the sequence below, Bank B happens to commit first.</p>
      <figure><div className="node cp">Bank A and Bank B workers both read version 0 · empty history</div><div className="down" aria-hidden="true">↓</div><ol className="sequence-list"><li><strong>Bank B commits first.</strong> The history store binds the employee to Bank B at version 1.</li><li><strong>Bank A checks version 0.</strong> The store finds a newer version and asks the worker to retry.</li><li><strong>Bank A reads version 1.</strong> With Bank B already recorded, it evaluates again and confirms a denial.</li></ol><figcaption>One valid ordering. If Bank A commits first, the roles reverse.</figcaption></figure>
      <p>The port lets workers evaluate the rule concurrently and puts the version check where the decision becomes final. The history store checks the version and changes it under one lock. That is what makes the “still version 0?” check useful. If it checked first and updated later, two workers could still pass the check before either update took effect.</p>
      <p>The demonstration forces both workers to read version 0. Here is one run:</p>
      <pre className="legacy-output" tabIndex={0}><code>{"Bank A: DENY (versions read: (0, 1))\nBank B: PERMIT (versions read: (0,))\nCommitted history: Bank B"}</code></pre>
      <p>Bank A can win another run. The guarantee is that an employee with initially empty history cannot get permission to read both banks. The failed version check tells a worker its answer needs a second look. The new history tells the worker whether the rule now permits or denies it.</p>
      <h2>Where the demonstration stops</h2>
      <p>The original was an asynchronous DistAlgo implementation based on research in concurrent evaluation of history-based policies. The portable version isolates the bank conflict in one process. It keeps policy evaluation separate from confirming the decision and updating history. It does not implement all the original coordinator messages or every rule in the sample policy document.</p>
      <p>The test for two different employees shows why the version belongs to the employee’s history. Two people can make independent choices. If access rules also depended on shared resource state, checking one employee’s history would be insufficient. You would have to identify and validate the resource state that the decision used as well.</p>
      <h2>Run the demo</h2><p>Use the setup steps in the project README, then run the example from the project directory.</p><pre className="legacy-output" tabIndex={0}><code>{"python policy_demo.py\npython -m unittest -v"}</code></pre><p><a href="https://github.com/arunrajanwork/history-based-policy-demo">Source and setup instructions</a>.</p><h2>Key Takeaways</h2>
      <ul><li>When granting access changes policy state, the next request can have a different answer.</li><li>Two workers can correctly evaluate the same snapshot and still propose decisions that cannot both take effect.</li><li>The code that confirms an access decision must check the state the decision relied on and update it as one operation.</li></ul>
      <h2>References</h2>
      <ul><li><a href="https://github.com/arunrajansharma/HistoryBasedPolicyEvaluation">Original DistAlgo project by Arun Rajan and Arunesh Pandey</a></li><li><a href="https://www.acsac.org/2015/program-final/s36.html">Decat, Lagaisse and Joosen, ACSAC 2015</a></li></ul>
    </article>
  );
}
