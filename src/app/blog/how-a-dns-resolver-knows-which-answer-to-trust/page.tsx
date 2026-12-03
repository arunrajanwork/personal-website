import type { Metadata } from "next";
import Link from "next/link";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "How a DNS Resolver Knows Which Answer to Trust";
const description = "Follow a signed DNS answer from a trusted parent key to a child zone, then see what changes when the answer is altered.";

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
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · Project documented in 2017 · Published <time dateTime="2026-12-03">December 3, 2026</time></p>
      <p>A resolver asks for the address of <code>www.lab.example.</code> and gets back 192.0.2.42. A second response gives 192.0.2.43. Either looks like a valid IPv4 address. What evidence tells the resolver which one the zone actually published?</p>
      <p>I first explored DNS lookups and signatures in a Stony Brook project documented in 2017. The new Java demo narrows that experiment to one question: how does a resolver establish that it has the right key to verify an answer? <a href="https://github.com/arunrajansharma/Domain-Name-Service-Resolver-with-DNSSEC">See the original MyDig project</a>.</p>
      <h2>Start with a key you already trust</h2>
      <p>A signature check is only as useful as the key you verify it with. If a response could supply its own trusted key, it could simply sign its own answer. DNSSEC validation starts from a trust anchor, a key or key reference the resolver already trusts. Public DNS validation commonly starts with the root. Our offline demo starts at the fictional parent zone example. so you can see one delegation up close.</p>
      <h2>Follow the delegation to the child</h2>
      <p>The parent publishes a DS record for lab.example. Its digest covers the child zone’s canonical name and DNSKEY record data. A record set, or RRset, groups records with the same name, type, and class. DNSSEC signs the set as a whole. First the resolver verifies the signature over the parent’s DS record set using its trusted parent key. Then it computes the digest of the child’s key and compares it to that authenticated DS. If it matches, the resolver can use the matching key to verify the child’s DNSKEY record set. That is how the parent’s authorization reaches the child. The demo uses the same child key to sign the key set and the address record set. A zone can use separate keys for those jobs.</p>
      <figure>
        <div className="node cp">Trust anchor · example. public key</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node">Verify the parent’s signature over the DS record set for lab.example.</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node">Match the DS digest to a child DNSKEY and verify the child’s key set</div>
        <div className="down" aria-hidden="true">↓</div>
        <div className="node dp">Use an authenticated child key to verify the address record set</div>
        <figcaption>Each check supplies the information needed for the next one. This is one link in a DNSSEC authentication chain.</figcaption>
      </figure>
      <h2>Check the answer the application will use</h2>
      <p>Now the resolver can verify the RRSIG covering the address record set with an authenticated key from the child zone. In the demo, the signature verifies for 192.0.2.42. Change the address to 192.0.2.43 while keeping the signature, and verification fails. The destination can be a perfectly well-formed IP address. The signature check asks whether the data matches what was signed. The zone could publish 192.0.2.43 later with a fresh valid signature. DNSSEC authenticates the origin and integrity of signed records. It leaves transport encryption and the safety of the destination to other mechanisms.</p>
      <figure>
        <div className="node cp">Same signature and authenticated child key</div>
        <div className="twocol">
          <section><strong>Original address</strong><div className="node dp">192.0.2.42 · signature verifies</div></section>
          <section><strong>Changed address</strong><div className="node bad">192.0.2.43 · signature fails</div></section>
        </div>
        <figcaption>The demo changes the signed data while keeping the signature fixed.</figcaption>
      </figure>
      <h2>Try the same checks in Java</h2>
      <p>The Java 17 demo creates a fictional parent, child, and address record set entirely in memory. The parent’s public key stands in for a configured trust anchor. The fixture uses one key per zone. Live DNS resolvers also need to handle lookup, key changes, and authenticated denial of existence. This lab isolates the validation path for one positive answer.</p>
      <p>Clone the demo and run <code>mvn -q compile exec:java</code>. After Maven downloads its dependencies, the program needs no DNS server or network access. <a href="https://github.com/arunrajanwork/dnssec-validation-demo">Get the runnable demo and setup instructions</a>.</p>
      <h2>Key Takeaways</h2>
      <ul><li>A trust anchor supplies the starting point for validation.</li><li>A signed DS record connects an authenticated parent to a child’s public key.</li><li>The answer’s signature verifies the signed record set. It fails if you change the address and keep the original signature.</li></ul>
      <h2>References</h2>
      <ul>
        <li><a href="https://www.rfc-editor.org/info/rfc4035/">RFC 4035, DNSSEC protocol modifications</a></li>
        <li><a href="https://github.com/arunrajansharma/Domain-Name-Service-Resolver-with-DNSSEC">Original MyDig resolver and DNSSEC experiment</a></li>
      </ul>
    </article>
  );
}
