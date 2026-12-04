import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "./article.css";

const title = "Why Cloud Systems Separate the Control Plane and Data Plane";
const description = "When a cloud management service fails, can an existing bucket still serve reads? Trace the dependencies that decide which operations survive.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/why-cloud-systems-separate-control-plane-and-data-plane" },
  openGraph: { title, description, type: "article", publishedTime: "2026-11-27", authors: ["Arun Rajan"], siteName: "Learn with Arun Rajan" },
  twitter: { card: "summary", title, description },
};

export default function Article() {
  return (
    <article className="journal-article">
      <Link className="text-link" href="/blog">All writing</Link>
      <h1>Why Cloud Systems Separate the Control Plane and Data Plane</h1>
      <ArticleReadingGuide minutes={6} background="Introductory distributed systems or basic cloud infrastructure" />
<p><em>How local state, delegated authority and independent failure boundaries help distributed systems keep serving workloads during infrastructure failures.</em></p>
<p className="article-byline">Arun Rajan · November 27, 2026 · Distributed systems</p>
<p>Working on control-plane APIs and asynchronous provisioning taught me to ask a specific question about a cloud service. After a resource has been created, what does the next customer request still depend on?</p>
<p>Consider an object store. A customer wants to create a bucket. Another customer wants to read an object from a bucket that already exists. Both call the same service, but the two requests have different work to do. If the regional provisioning service is down, which request can still succeed?</p>

<h2>Start with one existing object</h2>
<p>Creating a bucket may involve a quota check, a placement decision, and recording who owns the resource. Reading an existing object needs a way to locate it, decide whether to serve it, and fetch the bytes. The management functions make up the <strong>control plane</strong>. The services that process requests against the resources make up the <strong>data plane</strong>.</p>
<figure>
  <div className="twocol">
    <section><strong>Create a bucket</strong><div className="node cp">Check quota and pick placement</div><div className="down" aria-hidden="true">↓</div><div className="node cp">Record the resource and its owner</div></section>
    <section><strong>Read an existing object</strong><div className="node dp">Find the object and check access</div><div className="down" aria-hidden="true">↓</div><div className="node dp">Return bytes from storage</div></section>
  </div>
  <figcaption>These are two paths through an illustrative object store. A provisioning failure can leave the read path available if the read’s own dependencies are healthy.</figcaption>
</figure>
<p>Calling something a data-plane operation doesn’t make it independent. If the read has to call the provisioning database every time it needs a bucket location, that database is now on the read path. One classic example of a different design is the Google File System. A client obtained chunk locations from the master and transferred file data directly with chunkservers. Cached locations let it avoid asking the master for every operation, within the limits of the cached information. <a href="#ref-2">Google File System paper</a>.</p>

<h2>Recovering capacity is a different request</h2>
<p>Now suppose a storage worker fails during the same incident. If the object has a healthy replica and requests can reach it, reads can continue. If traffic exceeds the remaining workers’ capacity, creating replacements might require the management path that just went down. The question changes from “Can this worker handle a read?” to “Can the system recover enough capacity without provisioning anything?”</p>
<p>For example, suppose three availability zones each serve up to 1,000 requests a second. Under even load and with one zone gone, two zones can serve 2,000. If demand is 2,400, rerouting alone can’t make up the shortfall. Provisioning each zone for 1,200 ahead of time gives the remaining two a combined capacity of 2,400, assuming dependencies and traffic distribution can sustain it. That’s the trade-off behind static stability. You pay for capacity before the failure so recovery can use resources that already exist. <a href="#ref-5">AWS on static stability using availability zones</a>.</p>
<p>Kubernetes has a related distinction. A healthy worker’s kubelet can restart a container it already manages. Replacing a workload on another node involves cluster-level coordination and scheduling. The operations sound similar to a caller who just wants the workload back, but they rely on different components. <a href="#ref-3">Kubernetes cluster architecture</a> · <a href="#ref-4">Pod lifecycle</a>.</p>

<h2>When the information changes during an outage</h2>
<p>Suppose the bucket is still serving reads and its owner revokes a credential. If the data plane checks access from locally available policy, it can keep working during a management outage. How long might it keep honoring a permission that was just revoked?</p>
<p>There’s no blanket answer. A service might accept a signed grant until its expiry, expire cached policy after a short period, or require a fresh policy decision for sensitive operations. The first two limit how stale a decision can become if their expiry rules are enforced. The last adds a dependency to the request path. The useful part of the design is being explicit about which operations can use older information, for how long, and what they do when that limit is reached. <a href="#ref-9">JWT expiration semantics</a> · <a href="#ref-10">OCI on separating policy decision and enforcement</a>.</p>

<h2>Follow the request to the failure boundary</h2>
<p>Even with a clean management boundary, shared runtime dependencies can still make customers fail together. A cell-based service puts groups of resources behind separate runtime stacks so a failure in one cell can affect fewer customers. The request router and any shared dependencies still need scrutiny. A cell diagram that omits a global lookup on every request can hide the very dependency you were trying to remove. <a href="#ref-8">AWS on cell-based architecture</a>.</p>
<p>For the object store, I’d review four operations individually. Creating a bucket needs management. Reading existing data can survive if the route, replica, and authorization decision are available. Replacing a replica needs coordination and capacity. Enforcing a fresh revocation needs a way to deliver it or a bound on the older grant. That’s a more useful design review than asking whether the service as a whole is up.</p>

<h2 id="key-takeaways">Key Takeaways</h2>
<ul>
  <li>Trace the dependencies of an operation after provisioning finishes. That is where control-plane coupling can persist.</li>
  <li>Work can continue during a management outage when the required data, permissions, and capacity are already available.</li>
  <li>Local decisions need freshness bounds. Separate runtime stacks help only where their dependencies are also separated.</li>
</ul>
<h2>References</h2>
<p id="ref-2" className="article-reference"><a href="https://research.google/pubs/the-google-file-system/">S. Ghemawat, H. Gobioff and S.-T. Leung. The Google File System. SOSP, 2003</a>.</p>
<p id="ref-3" className="article-reference"><a href="https://kubernetes.io/docs/concepts/architecture/">Kubernetes. Cluster Architecture</a> and <a href="https://kubernetes.io/docs/concepts/architecture/controller/">Controllers</a>.</p>
<p id="ref-4" className="article-reference"><a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/">Kubernetes. Pod Lifecycle</a>.</p>
<p id="ref-5" className="article-reference"><a href="https://aws.amazon.com/builders-library/static-stability-using-availability-zones/">Amazon Builders’ Library. Static Stability Using Availability Zones</a>.</p>
<p id="ref-8" className="article-reference"><a href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/what-is-a-cell-based-architecture.html">AWS. What Is a Cell-Based Architecture?</a>.</p>
<p id="ref-9" className="article-reference"><a href="https://www.rfc-editor.org/rfc/rfc7519">M. Jones, J. Bradley and N. Sakimura. JSON Web Token (JWT), RFC 7519. IETF, 2015</a>.</p>
<p id="ref-10" className="article-reference"><a href="https://blogs.oracle.com/cloud-infrastructure/pdppep-zerotrust-oracle-cloud">S. Bhamidipati. Decoupling Policy Decision and Enforcement Points to Support Zero-Trust Architecture on Oracle Cloud. Oracle, 2024</a>.</p>

    </article>
  );
}
