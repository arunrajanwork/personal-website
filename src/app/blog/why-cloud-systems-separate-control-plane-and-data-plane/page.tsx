import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "./article.css";

const title = "Why Cloud Systems Separate the Control Plane and Data Plane";
const description = "How local state, delegated authority and independent failure boundaries help distributed systems keep serving workloads during infrastructure failures.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/why-cloud-systems-separate-control-plane-and-data-plane" },
  openGraph: { title, description, type: "article", publishedTime: "2026-11-27", authors: ["Arun Rajan"], siteName: "Learn with Arun Rajan" },
  twitter: { card: "summary", title, description },
};

export default function Article() {
  return (
    <article className="journal-article cloud-plane-article">
      <style>{`
        .cloud-plane-article .policy-timeline { list-style: none; margin: 0; padding: 0; }
        .cloud-plane-article .policy-timeline li { display: grid; grid-template-columns: 5.25rem minmax(0, 1fr); align-items: baseline; gap: 12px; padding: 10px 0; border-bottom: 1px solid #cadbd9; }
        .cloud-plane-article .policy-timeline li:last-child { border-bottom: 0; }
        .cloud-plane-article .policy-timeline strong { color: #264e6b; }
        @media (max-width: 560px) {
          .cloud-plane-article figure.cloud-dependency, .cloud-plane-article figure.cloud-policy { padding: 12px; font-size: 13px; }
          .cloud-plane-article .cloud-dependency .twocol { flex-direction: column; }
          .cloud-plane-article .policy-timeline li { grid-template-columns: 4.25rem minmax(0, 1fr); gap: 8px; }
        }
      `}</style>
      <Link className="text-link" href="/blog">All writing</Link>
      <h1>Why Cloud Systems Separate the Control Plane and Data Plane</h1>
      <ArticleReadingGuide minutes={12} background="Graduate systems coursework or cloud infrastructure experience" />
<p><em>How local state, delegated authority and independent failure boundaries help distributed systems keep serving workloads during infrastructure failures.</em></p>
<p className="article-byline">Arun Rajan · November 27, 2026 · Distributed systems</p>
<p>Imagine a cloud provider experiencing an outage in its virtual machine provisioning service. Customers attempting to launch new instances receive errors. Meanwhile, thousands of existing virtual machines continue executing database transactions, processing data and serving application traffic.</p>
<p>How can a cloud service experience an outage while its existing resources remain operational? What determines which operations survive and which become unavailable?</p>
<p>The answers lie in the separation of the <strong>control plane and data plane</strong>, and in how these planes exchange state.</p>
<h2>Creating a resource versus using it</h2>
<p>Consider a request to provision a managed database. The service may need to authorize the caller, validate quotas, allocate compute and storage, configure networking, persist resource metadata and execute a provisioning workflow. Each of these steps can involve a separate distributed service.</p>
<p>Once the database has been provisioned, executing a query may require a much smaller set of dependencies. The database engine processes the query, reads or writes storage and returns a result.</p>
<figure><div className="twocol"><section><b>Provisioning path</b><div className="node cp">Create database</div><div className="down">↓</div><div className="node cp">Provisioning workflow</div><div className="down">↓</div><div className="row"><div className="node">Quota</div><div className="node">Metadata</div><div className="node">Compute</div></div></section><section><b>Query path</b><div className="node dp">SQL client</div><div className="down">↓</div><div className="node dp">Database engine</div><div className="down">↓</div><div className="node dp">Storage</div></section></div><figcaption>Figure 1. Provisioning and query execution have different dependency graphs.</figcaption></figure>
<p>These different dependency graphs motivate the division of a cloud service into two logical planes. The control plane establishes, modifies and coordinates the state under which the service operates. The data plane executes the customer's workload using that state.</p>
<table><thead><tr><th scope="col">Control plane</th><th scope="col">Data plane</th></tr></thead><tbody><tr><td>Resource provisioning and deletion</td><td>Request execution</td></tr><tr><td>Configuration and placement</td><td>Data processing and storage I/O</td></tr><tr><td>Lifecycle management</td><td>Operation of provisioned resources</td></tr><tr><td>Policy administration</td><td>Policy enforcement</td></tr></tbody></table>
<p>Both planes may consist of load-balanced services, databases, queues and replicated processes. Their responsibilities give rise to different architectural requirements.</p>
<p>The distinction is easiest to test on one request. Suppose a database query needs to know which replicas it can use. The query worker could ask the management service each time. It could also use a routing table it received earlier, provided the entries are still valid. Both approaches have the same logical control and data planes. They behave differently when the management service stops answering.</p>
<figure className="cloud-dependency">
  <div className="twocol">
    <section>
      <strong>Management lookup on every query</strong>
      <div className="node">Query worker needs a replica address</div>
      <div className="down" aria-hidden="true">↓</div>
      <div className="node bad">Management service is unreachable</div>
      <div className="node">Worker can’t route the query</div>
    </section>
    <section>
      <strong>Routing state already at the worker</strong>
      <div className="node">Worker has a usable routing entry</div>
      <div className="down" aria-hidden="true">↓</div>
      <div className="node dp">Worker reaches a healthy replica</div>
      <div className="node">Query can complete</div>
    </section>
  </div>
  <figcaption>Figure 2. The location of routing state changes which requests can survive the same management outage.</figcaption>
</figure>
<p>The second path buys time. If a replica moves during the outage, the routing entry may stop being useful. The worker needs a rule for when to use its last known route, when to try an already known alternative, and when to fail. That rule is part of the operation’s availability.</p>
<h2>Different traffic, different constraints</h2>
<p>Consider an illustrative object storage service that hosts one million buckets. Over a day, it might process 35,000 bucket management operations and 600 million object reads and writes. The runtime request volume exceeds the management request volume by more than four orders of magnitude.</p>
<p>Provisioning workflows may tolerate seconds or minutes of latency and substantial coordination. Individual storage requests often have much tighter latency and throughput objectives. Independent scaling and resource pools allow engineers to accommodate both patterns while reducing interference between them.</p>
<p>Every required synchronous dependency can also introduce another opportunity for a request to fail. If five independent dependencies each have 99.9% availability, their joint availability is approximately:</p>
<p><strong>0.999⁵ ≈ 99.50%</strong></p>
<p>This is a simplified model, since real failures can be correlated and availability depends on request semantics and recovery mechanisms.</p>
<blockquote>Which dependencies are necessary to create a resource, and which must remain available for every subsequent operation?</blockquote>
<p>Oracle Cloud Infrastructure (OCI) describes this distinction explicitly. Its resilience documentation states that existing compute instances, attached block volumes and associated virtual networking can remain operational when a logical data center is isolated from regional management functions. Regional services are also designed to continue operating when isolated from global control-plane functions. <sup><a href="#ref-1" aria-label="Reference 1">[1]</a></sup></p>
<h2>Centralized coordination, distributed execution</h2>
<p>The Google File System (GFS), published in 2003, provides an early example of centralized metadata management alongside distributed data transfer. <sup><a href="#ref-2" aria-label="Reference 2">[2]</a></sup> A single master maintains the filesystem namespace, file-to-chunk mappings and chunk replica locations. Chunkservers store the actual contents. The master persists namespace and mapping changes in its operation log, while replica locations are reconstructed from chunkservers.</p>
<figure><div className="row"><div className="node dp">Client</div><div className="edge">⇄ Metadata lookup ⇄</div><div className="node cp">GFS master</div></div><div className="down">↓ Direct file transfer</div><div className="row"><div className="node dp">Chunkserver A</div><div className="node dp">Chunkserver B</div><div className="node dp">Chunkserver C</div></div><figcaption>Figure 3. GFS separates metadata coordination from bulk data transfer.</figcaption></figure>
<p>If 1,000 clients each read at 100 MB/s, proxying file contents through the master would introduce 100 GB/s of aggregate data transfer through a single component. Keeping these transfers outside the master makes centralized coordination practical at much larger scale.</p>
<p>GFS delegates mutation ordering through leases. The master grants one replica authority as the primary for a chunk. That primary orders mutations during its lease, and the replicas apply them in the same order. A lease initially lasts 60 seconds and may be extended through heartbeats.</p>
<p>During a master failure, clients with usable cached metadata can continue reading available chunks. Writes to existing chunks may continue while a valid lease remains in effect. Operations that require a new lease or modify the namespace generally need an active master. Shadow masters can also support read-only access, potentially with slightly delayed metadata.</p>
<p>The independence of GFS from its master varies by operation and over time.</p>
<h2>Local recovery and coordinated recovery</h2>
<p>Kubernetes illustrates the same distinction through a declarative management model. A user specifies desired state, such as a Deployment with three replicas. Controllers observe cluster state through the API server and work toward convergence, while the scheduler selects nodes and kubelets manage assigned Pods. <sup><a href="#ref-3" aria-label="Reference 3">[3]</a></sup></p>
<p>Suppose the API server becomes unavailable. Existing containers can continue executing while their runtime dependencies remain healthy. A kubelet may even restart a failed container in an existing Pod. However, replacing the Pods from a failed worker on other nodes generally requires an operational API server and scheduling path. <sup><a href="#ref-4" aria-label="Reference 4">[4]</a></sup></p>
<figure><div className="node cp">API server unavailable</div><div className="down">↓</div><div className="twocol"><section><b>Healthy worker</b><div className="node dp">kubelet + container runtime</div><div className="node dp">Local container restart</div></section><section><b>Failed worker</b><div className="node bad">Node unavailable</div><div className="node bad">Replacement needs scheduling</div></section></div><figcaption>Figure 4. Local recovery can proceed during failures that prevent coordinated recovery.</figcaption></figure>
<p>Local recovery uses state already present on a node. Coordinated recovery requires the ability to observe, agree on or modify distributed state. A system can support the former during failures that prevent the latter.</p>
<h2>Static stability and recovery capacity</h2>
<p>Amazon calls a related resilience property <em>static stability</em>. A statically stable system continues performing its intended workload during specified failures using capacity and state established beforehand. <sup><a href="#ref-5" aria-label="Reference 5">[5]</a></sup></p>
<p>Suppose an application serves 2,400 requests per second across three availability zones (AZs). Each initially supports 1,000 requests per second. The loss of one AZ leaves a capacity deficit of 400 requests per second. The application now depends on provisioning additional infrastructure during an outage.</p>
<figure><div className="twocol"><section><b>Reactive recovery</b><div className="bars"><div className="bar" style={{ height: 100 }}>1,000</div><div className="bar" style={{ height: 100 }}>1,000</div><div className="bar lost" style={{ height: 100 }}>Lost</div></div><div className="sum bad">2,000 / 2,400 requests/s</div></section><section><b>Pre-provisioned capacity</b><div className="bars"><div className="bar" style={{ height: 120 }}>1,200</div><div className="bar" style={{ height: 120 }}>1,200</div><div className="bar lost" style={{ height: 120 }}>Lost</div></div><div className="sum dp">2,400 / 2,400 requests/s</div></section></div><figcaption>Figure 5. Pre-provisioned capacity absorbs the loss of one AZ.</figcaption></figure>
<p>If each zone instead supports 1,200 requests per second before the failure, the remaining two can absorb the demand. Under ideal assumptions of equal zone capacity and freely redistributable traffic, the minimum capacity multiplier to withstand one lost zone is:</p>
<p><strong>Capacity multiplier = N / (N − 1)</strong></p>
<p>For three zones, losing one leaves two thirds of the capacity in service. Multiplying the original demand by 3/2 allocates 3,600 requests per second across the three zones, or 1,200 per zone. Two surviving zones can then handle the original demand of 2,400. This calculation covers the capacity of the serving fleet. Routing and any shared storage must also handle the shifted traffic.</p>
<table><thead><tr><th scope="col">Availability zones</th><th scope="col">Minimum additional capacity</th></tr></thead><tbody><tr><td>2</td><td>100%</td></tr><tr><td>3</td><td>50%</td></tr><tr><td>4</td><td>33.3%</td></tr><tr><td>5</td><td>25%</td></tr></tbody></table>
<p>Pre-provisioning has a direct economic cost. It also reduces the amount of work the system must perform under stress, when many customers may be attempting recovery simultaneously. Traffic redistribution itself must remain operational, and real deployments need headroom beyond this theoretical minimum.</p>
<h2>Physical isolation and cell architecture</h2>
<p>The planes can be logically independent and still share a physical failure boundary. Deploying both on the same hardware or infrastructure exposes them to correlated failures. OCI addresses this dimension through availability domains and fault domains, including isolation within smaller cloud regions. <sup><a href="#ref-6" aria-label="Reference 6">[6]</a></sup><sup><a href="#ref-7" aria-label="Reference 7">[7]</a></sup></p>
<p>Service architects can further limit failure impact by partitioning a large runtime into cells. Each cell serves a bounded subset of resources and can have dedicated compute, queues and storage. <sup><a href="#ref-8" aria-label="Reference 8">[8]</a></sup></p>
<figure><div className="row"><div className="node cp">Resource management</div><div className="node dp">Customer requests</div></div><div className="down">↓</div><div className="node">Request router</div><div className="down">↓</div><div className="row"><section className="cell"><b>Cell A</b><div className="node dp">Runtime</div><div className="node dp">Storage</div></section><section className="cell bad"><b>Cell B · impaired</b><div className="node bad">Runtime</div><div className="node bad">Storage</div></section><section className="cell"><b>Cell C</b><div className="node dp">Runtime</div><div className="node dp">Storage</div></section></div><figcaption>Figure 6. Dedicated cell dependencies can contain failures within one cell.</figcaption></figure>
<p>Cells introduce trade-offs of their own. Resource placement, routing, migration and capacity balancing become more complicated. A shared router or downstream service can also become a source of correlated failures. The isolation boundary is only as strong as the dependencies it actually isolates.</p>
<h2>When local state becomes stale</h2>
<p>Control-plane independence becomes harder when a runtime operation requires recently updated state. Consider a storage gateway that enforces access permissions. An administrator revokes a user's authorization while one gateway is partitioned from the policy service.</p>
<p>From the gateway's perspective, two events are indistinguishable. The administrator may have changed the policy, or the policy may have stayed the same. Refreshing from a stale local replica cannot establish which event occurred. The gateway can continue serving requests based on prior state, or enforce a freshness bound and reject requests once the bound is exceeded.</p>
<p>Cryptographically signed, short-lived authorization tokens offer another approach. If a gateway has the verification key and the client can obtain tokens from an authoritative issuer, it can validate a token locally. Expiration bounds the duration of previously issued authorization, subject to clock skew and the issuer's policy freshness. <sup><a href="#ref-9" aria-label="Reference 9">[9]</a></sup></p>
<p>For example, consider a client holding a grant that expires five minutes after issue. The gateway is isolated from the policy service but can still verify the signature and recognize the expiry. An administrator revokes access two minutes after issue. Under a policy that accepts the grant until expiry, the disconnected gateway can continue accepting it until minute five. A design that requires faster revocation needs a shorter grant lifetime or another way to deliver the change.</p>
<figure className="cloud-policy">
  <ol className="policy-timeline">
    <li><strong>Minute 0</strong><span>The authority issues a signed grant that expires at minute 5.</span></li>
    <li><strong>Minute 2</strong><span>Access is revoked. The disconnected gateway has no revocation update and can still accept the unexpired grant.</span></li>
    <li><strong>Minute 5</strong><span>The grant expires. The gateway rejects that grant even if it still cannot reach the policy service.</span></li>
  </ol>
  <figcaption>Figure 7. In this illustrative design, expiry bounds how long a previously issued grant remains usable. The example assumes aligned clocks, local expiry enforcement, and an issuer that stops issuing grants after revocation.</figcaption>
</figure>
<p>Oracle's discussion of separating policy decision and enforcement points provides a related architectural example. <sup><a href="#ref-10" aria-label="Reference 10">[10]</a></sup> Independence of enforcement from resource management remains compatible with dependencies on an authorization authority. System designers must define which failures the service is expected to tolerate and how quickly policy changes must take effect.</p>
<p>There is an instructive similarity between time-limited authorization tokens and GFS leases. Both are mechanisms for delegated, bounded authority. Their semantics differ, but both reduce communication with a central authority while placing conditions on how long local operation can safely continue.</p>
<h2>Designing for failure at the operation level</h2>
<p>The Google File System, Kubernetes and contemporary cloud infrastructure illustrate different approaches to separating management and execution. A system can serve existing workloads during a management outage and still need functioning coordination to create resources, repair replicas or enforce new configuration.</p>
<p>When designing a distributed service, the useful questions are specific to each operation.</p>
<ul><li>Which dependencies are required to create and use a resource?</li><li>What information is locally available during a failure?</li><li>Which recovery actions can take place using existing state?</li><li>How long may that state remain valid?</li><li>What physical and logical dependencies can cause correlated failures?</li></ul>
<p>The answers determine the actual availability that customers experience. Separating the planes gives engineers a way to structure those answers and design services that continue performing useful work even when parts of their management infrastructure are unavailable.</p>
<section aria-labelledby="key-takeaways">
  <h2 id="key-takeaways">Key Takeaways</h2>
  <ul>
    <li><strong>Separate resource creation from resource execution.</strong> Minimize the data plane's runtime dependencies on provisioning and management services to improve availability and scalability.</li>
    <li><strong>Design for static stability.</strong> Maintain sufficient capacity and locally available state to continue serving workloads during failures without requiring additional provisioning.</li>
    <li><strong>Isolate failure boundaries.</strong> Logical separation, independent resource pools, availability domains and cell-based architectures help contain failures and reduce correlated outages.</li>
    <li><strong>Balance local autonomy with consistency.</strong> Cached metadata, leases and signed tokens reduce centralized coordination, but their validity and freshness determine how long independent operation can safely continue.</li>
  </ul>
</section>
<h2>References</h2>
<p id="ref-1" className="article-reference">1. <a href="https://www.oracle.com/cloud/iaas/faq.html">Oracle. OCI Resilience and Availability FAQ</a>.</p>
<p id="ref-2" className="article-reference">2. <a href="https://research.google/pubs/the-google-file-system/">S. Ghemawat, H. Gobioff and S.-T. Leung. The Google File System. SOSP, 2003</a>.</p>
<p id="ref-3" className="article-reference">3. <a href="https://kubernetes.io/docs/concepts/architecture/">Kubernetes. Cluster Architecture</a> and <a href="https://kubernetes.io/docs/concepts/architecture/controller/">Controllers</a>.</p>
<p id="ref-4" className="article-reference">4. <a href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/">Kubernetes. Pod Lifecycle</a>.</p>
<p id="ref-5" className="article-reference">5. <a href="https://aws.amazon.com/builders-library/static-stability-using-availability-zones/">Amazon Builders’ Library. Static Stability Using Availability Zones</a>.</p>
<p id="ref-6" className="article-reference">6. <a href="https://blogs.oracle.com/cloud-infrastructure/first-principles-shrink-wrap-the-cloud-scale">Oracle Cloud Infrastructure. First Principles: Shrink Wrap the Cloud Scale</a>.</p>
<p id="ref-7" className="article-reference">7. <a href="https://blogs.oracle.com/cloud-infrastructure/using-availability-domains-and-fault-domains-to-improve-application-resiliency">L. Gabriel. Using Availability Domains and Fault Domains to Improve Application Resiliency. Oracle, 2018</a>.</p>
<p id="ref-8" className="article-reference">8. <a href="https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/what-is-a-cell-based-architecture.html">AWS. What Is a Cell-Based Architecture?</a>.</p>
<p id="ref-9" className="article-reference">9. <a href="https://www.rfc-editor.org/rfc/rfc7519">M. Jones, J. Bradley and N. Sakimura. JSON Web Token (JWT), RFC 7519. IETF, 2015</a>.</p>
<p id="ref-10" className="article-reference">10. <a href="https://blogs.oracle.com/cloud-infrastructure/pdppep-zerotrust-oracle-cloud">S. Bhamidipati. Decoupling Policy Decision and Enforcement Points to Support Zero-Trust Architecture on Oracle Cloud. Oracle, 2024</a>.</p>

    </article>
  );
}
