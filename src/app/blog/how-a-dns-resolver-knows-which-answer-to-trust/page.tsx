import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "The DNS Answer My Resolver Hadn’t Checked";
const description = "A DNSSEC check in my 2017 resolver verified a zone’s key. Revisiting MyDig showed what it takes to verify the address a caller actually uses.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/how-a-dns-resolver-knows-which-answer-to-trust" },
  openGraph: { title, description, type: "article", publishedTime: "2026-12-03", authors: ["Arun Rajan"], siteName: "Learn with Arun Rajan" },
  twitter: { card: "summary", title, description },
};

export default function Article() {
  return (
    <article className="journal-article dnssec-article">
      <style>{`
        .dnssec-article { max-width: 740px; }
        .dnssec-article .dns-trace { padding: 0; overflow: hidden; background: #14212c; color: #eef5fa; }
        .dnssec-article .dns-trace figcaption { margin: 0; padding: 9px 14px; background: #223342; color: #e0ebf2; font: 600 13px/1.5 system-ui, sans-serif; }
        .dnssec-article .dns-trace pre, .dnssec-article .dns-command { overflow-x: auto; padding: 14px; font: .875rem/1.65 ui-monospace, Consolas, monospace; }
        .dnssec-article .dns-command { background: #14212c; color: #eef5fa; border-radius: 8px; margin: 18px 0; }
        .dnssec-article .dns-proof .down { font: 600 13px/1.5 system-ui, sans-serif; }
        @media (max-width: 560px) { .dnssec-article .dns-proof { font-size: 13px; } }
      `}</style>
      <Link className="text-link" href="/blog#distributed-systems">Distributed Systems &amp; Cloud</Link>
      <h1>{title}</h1>
      <ArticleReadingGuide minutes={6} background="Introductory computer science or software development" />
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · Project documented in 2017 · Published <time dateTime="2026-12-03">December 3, 2026</time></p>
      <p>In 2017, at Stony Brook, I wrote a DNS resolver called MyDig. It started at a root server and followed referrals until it found an answer. I also wrote a version that checked DNSSEC records along the way. In that version, the program could print that it had verified a zone’s key, then make a separate lookup for the address and print whatever came back.</p>
      <p>The gap is easiest to see from the caller’s side. If I ask for the address of <code>nic.cz.</code>, the address is what I’m going to use. Verifying a key is useful only if the resolver also uses an authenticated key to verify those records. In the original code, the final address never went through that check. <a href="https://github.com/arunrajansharma/Domain-Name-Service-Resolver-with-DNSSEC/blob/cbcb5c7a85e67dde4e7e795f7eada11ffaf914c3/DNSSEC%20part/MyDig.java#L100-L125">See where the original code printed the answer</a>.</p>

      <h2>The server knows where to send you next</h2>
      <p>Start with a lookup for <code>nic.cz. A</code>. The <code>A</code> asks for an IPv4 address. MyDig has a short list of root server addresses, so it can send that question without first looking anything up. The root replies with a referral that lists the nameservers responsible for <code>cz.</code>. A referral may also include the servers’ IP addresses. Those addresses, called <em>glue</em>, save the resolver from having to look up a server before it can ask it a question.</p>
      <figure className="dns-trace">
        <figcaption>One live lookup, excerpted from MyDig’s output</figcaption>
        <pre tabIndex={0} aria-label="Live MyDig trace"><code>{`Query nic.cz. A at 198.41.0.4 (zone .)
  Referral to cz. via [...]
Query nic.cz. A at 194.0.12.1 (zone cz.)
  Authoritative response: NOERROR

  [DS and DNSKEY queries omitted]

Validation nic.cz. A: NOERROR, AD=true
DNSSEC: SECURE`}</code></pre>
      </figure>
      <p>In this run the next server returned the address. A machine can serve more than one DNS zone, so there didn’t have to be another referral for <code>nic.cz.</code>. This particular reply contained an address. <code>NOERROR</code> tells us the server reported no DNS error. The last two lines came later, after MyDig had verified the records it received. What would make that address fail the check?</p>

      <h2>Which key gets to sign for this name?</h2>
      <p>The repo includes a small offline experiment. It signs an address ending in <code>.42</code>, changes the address to <code>.43</code>, and tries the original signature again. Verification fails. Both addresses are well formed. What changed was the data covered by the signature.</p>
      <p>The signature check tells me the data matches a key. What tells me it’s the right key? If I accept a key just because it came back in a DNS reply, someone could hand me a different key and an answer signed with it. I need some evidence that the key belongs to the zone I asked about.</p>
      <p>In DNSSEC, that evidence comes from the parent. The parent publishes a <code>DS</code> record with a fingerprint derived from a child key and the child zone’s name. The resolver verifies the parent’s signature over the DS records, then looks for a child <code>DNSKEY</code> that matches. That matching key can authenticate the child’s published set of keys. The resolver can then use an authenticated key from that set to verify the signature over the address records.</p>
      <p>Follow that reasoning back far enough and you reach the root. There’s no parent above it to ask. The new MyDig ships with a root DS digest from IANA as its <strong>trust anchor</strong>. It uses the digest to identify an authentic root key, then verifies the root’s published key set with that key. The original code took its first DS record from the root’s reply without establishing a trusted root key. The root server’s IP address tells the program where to send a packet. The configured digest gives it a way to decide which root key to trust.</p>
      <figure className="dns-proof">
        <div className="node cp">Local root trust anchor</div>
        <div className="down">Match a fetched root key and verify the root key set ↓</div>
        <div className="node">Root signs the DS records for <code>cz.</code></div>
        <div className="down">Match the DS to a child key and verify the child’s key set ↓</div>
        <div className="node"><code>cz.</code> signs the DS records for <code>nic.cz.</code></div>
        <div className="down">Repeat the key check for <code>nic.cz.</code> ↓</div>
        <div className="node dp">An authenticated <code>nic.cz.</code> key verifies the address records</div>
        <figcaption>Each parent signs the DS record set for its child. The last signature covers the records the caller asked for.</figcaption>
      </figure>

      <h2>What changed in MyDig</h2>
      <p>The port keeps the original referral walk visible. <code>IterativeLookup</code> follows the referrals for the original query. When dnsjava’s validator needs a parent’s DS records or a zone’s DNSKEY records, it asks through that same code. The command prints the answer with its validation result after the lookup finishes.</p>
      <p>A failed signature and an unsigned delegation have different meanings. A zone can be legitimately unsigned. MyDig can return an address in that case, with an <code>INSECURE</code> label. If validation fails for data that should be signed, the program reports a lookup failure and withholds the rejected answer. One integration test feeds MyDig a changed address in a reply that claims to be authenticated. The resolver still rejects it after checking the signature locally.</p>
      <p>You can follow the live exchange with one command after cloning the repo.</p>
      <pre className="dns-command" tabIndex={0} aria-label="Run MyDig"><code>mvn -q compile exec:java &quot;-Dexec.args=nic.cz. A&quot;</code></pre>
      <p>In the trace, look for the queries after the address turns up. There’s a DS query on the parent side of each delegation and a DNSKEY query at the child. The line to look for is <code>DNSSEC: SECURE</code>, once the resolver has authenticated the chain and checked the address. The README also shows how to run the offline fixture or the tests if your network blocks direct DNS queries. <a href="https://github.com/arunrajanwork/dnssec-validation-demo">MyDig source and run instructions</a>.</p>

      <h2>Key Takeaways</h2>
      <ul>
        <li>Referrals lead a resolver to candidate answers. The DNSSEC checks establish whether it can authenticate those records.</li>
        <li>A local trust anchor starts the chain. Signed delegations let the resolver authenticate keys lower in the DNS hierarchy.</li>
        <li>The last check has to cover the records the caller will use. Verifying a zone’s keys only gets you part of the way there.</li>
      </ul>

      <h2>References</h2>
      <ul>
        <li><a href="https://www.rfc-editor.org/rfc/rfc4035.html#section-5">RFC 4035, Authenticating DNS Responses</a></li>
        <li><a href="https://www.iana.org/dnssec/files">IANA, DNSSEC Trust Anchors and Rollovers</a></li>
        <li><a href="https://github.com/arunrajansharma/Domain-Name-Service-Resolver-with-DNSSEC">Original MyDig repository</a></li>
      </ul>
    </article>
  );
}
