import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "How a DNS Resolver Knows Which Answer to Trust";
const description = "Follow a live DNS query from the root to an authoritative answer, then trace how the resolver authenticates that answer with DNSSEC.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/how-a-dns-resolver-knows-which-answer-to-trust" },
  openGraph: { title, description, type: "article", publishedTime: "2026-12-03", authors: ["Arun Rajan"] },
};

export default function Article() {
  return (
    <article className="journal-article">
      <Link className="text-link" href="/blog#distributed-systems">Distributed Systems &amp; Cloud</Link>
      <h1>{title}</h1>
      <ArticleReadingGuide minutes={5} background="Undergraduate networking or basic DNS knowledge" />
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · Project documented in 2017 · Published <time dateTime="2026-12-03">December 3, 2026</time></p>
      <p>When you ask for the address of <code>nic.cz.</code>, the DNS root cannot give you the address. It can tell you where to ask about <code>cz.</code>. Later, a server returns an answer. How does your resolver know that the zone actually published it?</p>
      <p>This is the question behind MyDig, a DNS resolver I built at Stony Brook and documented in 2017. The original project followed live referrals and experimented with parts of DNSSEC validation. The Java 17 port preserves the live walk and validates the requested record set before reporting it as secure. <a href="https://github.com/arunrajansharma/Domain-Name-Service-Resolver-with-DNSSEC">Read the original MyDig source</a>.</p>

      <h2>First, find a server that can answer</h2>
      <p>MyDig sends the question to a root server with recursion disabled. That tells the server to answer from its own view. For <code>nic.cz. A</code>, the root returns a referral to <code>cz.</code>. The referral names servers for the delegated zone and can include their IP addresses, called glue. The resolver uses eligible glue to pick a server to ask next. If the referral names a server outside the delegated zone and its address is needed, MyDig resolves that server name with a separate walk.</p>
      <figure>
        <div className="node cp">MyDig asks a root server · nic.cz. A</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node">Root refers MyDig to nameservers for cz.</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node dp">MyDig asks 194.0.12.1 · receives an authoritative answer</div>
        <figcaption>An abbreviated trace from one live run. A server can host more than one zone. The responding server address does not identify which zone signed the answer.</figcaption>
      </figure>
      <p>The answer arrived after two queries in this run. That only finishes the search. A referral supplies a candidate server, and an authoritative-answer flag is the sender’s assertion. DNSSEC has a separate job: verify the origin and integrity of the signed records.</p>

      <h2>Then, authenticate the key that signed it</h2>
      <p>DNSSEC starts with a <strong>trust anchor</strong> configured locally. MyDig ships with the current IANA root DS digest. It fetches the root DNSKEY records over the network and checks those records against the anchor. This is how it obtains a trusted starting point for the signatures it will encounter lower in the tree.</p>
      <p>At each signed delegation, the parent publishes a <strong>DS</strong> record for the child. The DS digest covers the child’s canonical name and DNSKEY record data. Once the parent’s signature over the DS record set verifies, the validator can compare that digest with the child’s key and use the matching key to authenticate the child’s DNSKEY record set. A record set groups records with the same name, type, and class.</p>
      <figure>
        <div className="node cp">Configured root DS → authenticate the fetched root DNSKEY set</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node">Root signs the DS for cz. → authenticate the cz. DNSKEY set</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node">cz. signs the DS for nic.cz. → authenticate the nic.cz. DNSKEY set</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node dp">Authenticated nic.cz. key → verify the address record set’s RRSIG</div>
        <figcaption>The DS is named for the child and signed by the parent. The final address signature is verified with an authenticated key from nic.cz.</figcaption>
      </figure>
      <p>MyDig’s validator requests each DS or DNSKEY it needs through the same iterative transport. That is why the run prints more root and authority queries after the address arrives. A DS query goes to the parent side of the delegation, while a DNSKEY query goes to the zone that owns the keys.</p>

      <h2>Follow the trace in the Java code</h2>
      <p>Start with <code>MyDig.java</code>. It connects dnsjava’s validating resolver and lookup session to <code>IterativeLookup.java</code>, which selects nameservers and sends the questions. Keeping those responsibilities separate lets you follow the referral loop without reading cryptographic code. It also lets the tests substitute scripted DNS messages and still exercise the same validation path.</p>
      <p>From a clone of the repo, run <code>mvn -q compile exec:java "-Dexec.args=nic.cz. A"</code>. Try <code>NS</code> or <code>MX</code> as well. The example requires a Java 17 or newer JDK, Maven, and direct access to public DNS servers on port 53. <a href="https://github.com/arunrajanwork/dnssec-validation-demo">Get the source and run instructions</a>.</p>
      <p>In the live run, the validator reported <code>AD=true</code> after verifying the answer locally. The walk clears any incoming AD flag. When the validator cannot authenticate an unsigned answer, the CLI labels the result insecure. A validation failure stops the lookup without printing the rejected answer.</p>

      <h2>Change one byte and repeat the check</h2>
      <p>The offline fixture is a smaller experiment. It signs <code>192.0.2.42</code> in a fictional zone, then checks <code>192.0.2.43</code> against the original signature. The changed record fails verification even though the new address is well formed. The zone could publish that address later with its own valid signature. To reproduce the test without querying live DNS, run <code>mvn -q compile exec:java "-Ddemo.mainClass=demo.DnssecDemo"</code> after Maven has cached the dependencies.</p>

      <h2>Key Takeaways</h2>
      <ul>
        <li>Referrals and glue help the resolver decide where to ask for an answer.</li>
        <li>A configured root trust anchor and parent-side DS records let the validator authenticate the keys it fetches.</li>
        <li>The final answer is secure only after its signed record set has been verified.</li>
      </ul>
      <h2>References</h2>
      <ul>
        <li><a href="https://www.rfc-editor.org/info/rfc4035/">RFC 4035, DNSSEC protocol modifications</a></li>
        <li><a href="https://github.com/arunrajansharma/Domain-Name-Service-Resolver-with-DNSSEC">Original MyDig resolver and DNSSEC experiment</a></li>
      </ul>
    </article>
  );
}
