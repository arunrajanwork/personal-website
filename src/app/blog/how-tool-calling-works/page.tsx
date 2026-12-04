import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "How Tool Calling Works";
const description = "Follow one object lookup from a model’s request to a Java function and back. Along the way, see what the application has to validate and what the call ID is for.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/how-tool-calling-works" },
  openGraph: { title, description, type: "article", publishedTime: "2026-12-02", authors: ["Arun Rajan"] },
};

export default function Article() {
  return (
    <article className="journal-article tool-calling-article">
      <style>{`
        .tool-calling-article { max-width: 720px; }
        .tool-calling-article :not(pre) > code {
          padding: .12em .3em;
          background: var(--subtle);
          border-radius: 4px;
          font-size: .83em;
          overflow-wrap: anywhere;
        }
        .tool-calling-article .code-example {
          overflow: hidden;
          margin: 22px 0;
          border: 1px solid #324454;
          border-radius: 10px;
          background: #14212c;
          color: #eef5fa;
        }
        .tool-calling-article .code-example figcaption {
          margin: 0;
          padding: 9px 14px;
          background: #223342;
          color: #e0ebf2;
          font: 600 13px/1.5 system-ui, sans-serif;
        }
        .tool-calling-article .code-example pre {
          overflow-x: auto;
          padding: 14px;
          margin: 0;
          font: .875rem/1.65 ui-monospace, Consolas, monospace;
          tab-size: 4;
        }
        .tool-calling-article .code-example pre:focus-visible {
          outline: 2px solid #8ed1f4;
          outline-offset: -3px;
        }
        .tool-calling-article .runnable-demo {
          margin: 22px 0;
          border: 1px solid var(--line);
          border-radius: 10px;
          padding: 12px 16px;
        }
        .tool-calling-article .runnable-demo summary {
          cursor: pointer;
          font: 600 .95rem/1.5 system-ui, sans-serif;
        }
        .tool-calling-article .runnable-demo p { margin: 14px 0; }
        .tool-calling-article .diagram-title {
          font-weight: 700;
          margin-bottom: 12px;
        }
        .tool-calling-article .message-flow,
        .tool-calling-article .call-pairs {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .tool-calling-article .message-flow li,
        .tool-calling-article .call-pairs li {
          display: grid;
          gap: 8px;
          margin: 8px 0;
          padding: 10px;
          border-radius: 8px;
          background: #edf4f2;
        }
        .tool-calling-article .message-flow li {
          grid-template-columns: minmax(0, 10.5rem) minmax(0, 1fr);
        }
        .tool-calling-article .call-pairs li {
          grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
          align-items: center;
        }
        .tool-calling-article .diagram-route { color: #264e6b; }
        .tool-calling-article .call-pairs li:nth-child(2) { background: #e9eff9; }
        .tool-calling-article .pair-label {
          display: block;
          color: #435b68;
          font-size: .85em;
          font-weight: 600;
        }
        .tool-calling-article .call-pairs code { overflow-wrap: anywhere; }
        @media (max-width: 560px) {
          .tool-calling-article .tool-diagram { padding: 12px; font-size: 13px; }
          .tool-calling-article .message-flow li { grid-template-columns: minmax(0, 1fr); gap: 3px; }
          .tool-calling-article .call-pairs li { grid-template-columns: minmax(0, 1fr); gap: 4px; }
          .tool-calling-article .pair-arrow { display: none; }
        }
      `}</style>
      <Link className="text-link" href="/blog">All writing</Link>
      <h1>{title}</h1>
      <ArticleReadingGuide minutes={5} background="Undergraduate programming or software engineering experience" />
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · <time dateTime="2026-12-02">December 2, 2026</time> · Agentic Engineering</p>

      <p>Suppose you ask an assistant, “How big is <code>reports/november.csv</code>?” The size lives in object storage. To answer with current data, the assistant needs a way to ask the storage system. We can give the model a description of a tool called <code>lookupObject</code> and let the application decide whether to run the lookup the model proposes.</p>
      <p>That exchange is <strong>tool calling</strong>. Here is one complete round trip for a tool that runs in your application.</p>
      <figure className="tool-diagram">
        <div className="diagram-title">One round trip for a client-executed tool</div>
        <ol className="message-flow">
          <li><strong className="diagram-route">1. App → Model</strong><span>Send the user’s question and the <code>lookupObject</code> definition.</span></li>
          <li><strong className="diagram-route">2. Model → App</strong><span>Request <code>lookupObject</code> with an object key and a call ID.</span></li>
          <li><strong className="diagram-route">3. App ↔ Tool</strong><span>Validate and authorize the request, then look up the object and get its size.</span></li>
          <li><strong className="diagram-route">4. App → Model</strong><span>Send back the size and the same call ID.</span></li>
          <li><strong className="diagram-route">5. Model → App</strong><span>Return an answer for the user or request another action.</span></li>
        </ol>
        <figcaption>The model proposes the lookup. Your application decides whether to run it and sends the observation back.</figcaption>
      </figure>
      <p>OpenAI and Anthropic use different message formats for this exchange. The examples below use a local Java representation so we can follow the same idea without an API key.</p>

      <h2>1. Give the model a tool it can describe</h2>
      <p>A tool definition has a name, a description, and an input schema. The description tells the model when the tool is useful. The schema describes the expected arguments. For <code>lookupObject</code>, a minimal schema could look like this:</p>
      <figure className="code-example">
        <figcaption>JSON · Input schema</figcaption>
        <pre tabIndex={0} aria-label="JSON input schema"><code>{`{
  "type": "object",
  "properties": {
    "key": { "type": "string" }
  },
  "required": ["key"],
  "additionalProperties": false
}`}</code></pre>
      </figure>
      <p>The model can then ask for <code>lookupObject</code> with <code>{"{\"key\": \"reports/november.csv\"}"}</code>. Your application still has to check whether the caller may read metadata for that object. The schema can tell you whether <code>key</code> is a string. Access depends on the identity and permissions of the caller.</p>

      <h2>2. Keep the request stable until execution</h2>
      <p>In Java, a <code>ToolCall</code> can carry an ID, the tool name, and a map of arguments. A record makes the map reference final. The map and any lists nested in it can still be mutable. Imagine a bulk lookup that accepts a list of object keys. If that list changes through a shared reference after an access check, execution may read a different set of objects.</p>
      <p>For this project I used an immutable snapshot of the JSON argument tree. Each map and list is copied and frozen. Immutable values such as strings can be shared. That gives validation and execution the same input, and lets a batch of calls use a simple, shallow snapshot of its list.</p>

      <h2>3. Run the tool and return the matching result</h2>
      <p>The application uses the requested name to find an implementation in a registry. Exact-name lookup means the advertised name and the execution target use the same identifier. Rejecting a duplicate registration prevents the target from changing silently during setup.</p>
      <p>Here’s the success path, after the application has checked the request. The application reads the value associated with <code>key</code> and includes the original call ID in the result.</p>
      <figure className="code-example">
        <figcaption>Java · Look up the object and correlate the result</figcaption>
        <pre tabIndex={0} aria-label="Java lookup and result excerpt"><code>{`var key = call.args().get("key");
Integer bytes = lookup.apply(key);
return new Result(call.id(), "SUCCESS", bytes + " bytes");`}</code></pre>
      </figure>
      <details className="runnable-demo">
        <summary>Full runnable Java 17 example</summary>
        <p>The demo uses an in-memory catalog and a scripted call. Save it as <code>ToolCallDemo.java</code> and run <code>java ToolCallDemo.java</code>.</p>
        <figure className="code-example">
          <figcaption>Java · ToolCallDemo.java</figcaption>
          <pre tabIndex={0} aria-label="Complete Java 17 example"><code>{`import java.util.Map;
import java.util.function.Function;

class ToolCallDemo {
    record Call(String id, String name, Map<String, String> args) {}
    record Result(String callId, String status, String text) {}

    public static void main(String[] args) {
        var catalog = Map.of("reports/november.csv", 2400);
        Map<String, Function<String, Integer>> tools =
            Map.of("lookupObject", catalog::get);

        var call = new Call("call-17", "lookupObject",
            Map.of("key", "reports/november.csv"));

        System.out.println(execute(call, tools));
    }

    static Result execute(Call call,
            Map<String, Function<String, Integer>> tools) {
        var lookup = tools.get(call.name());
        var key = call.args().get("key");
        if (lookup == null || key == null || key.isBlank()) {
            return new Result(call.id(), "BAD_INPUT",
                "Expected a registered tool and a nonblank key.");
        }

        Integer bytes = lookup.apply(key);
        if (bytes == null) {
            return new Result(call.id(), "FAILURE", "Object not found.");
        }
        return new Result(call.id(), "SUCCESS", bytes + " bytes");
    }
}`}</code></pre>
        </figure>
      </details>
      <figure className="code-example">
        <figcaption>Output</figcaption>
        <pre tabIndex={0} aria-label="Demo output"><code>Result[callId=call-17, status=SUCCESS, text=2400 bytes]</code></pre>
      </figure>
      <p>In a real exchange, the application sends that result back using the provider’s protocol. The call ID matters when the model calls <code>lookupObject</code> twice in one turn. Both results have the same tool name. Each call ID identifies a different lookup.</p>
      <figure className="tool-diagram">
        <div className="diagram-title">Two calls to the same tool</div>
        <ul className="call-pairs">
          <li>
            <div><span className="pair-label">Model request</span><code>call-17</code> · <code>reports/november.csv</code></div>
            <span className="pair-arrow" aria-hidden="true">→</span>
            <div><span className="pair-label">Tool result</span><code>call-17</code> · 2,400 bytes</div>
          </li>
          <li>
            <div><span className="pair-label">Model request</span><code>call-18</code> · <code>reports/october.csv</code></div>
            <span className="pair-arrow" aria-hidden="true">→</span>
            <div><span className="pair-label">Tool result</span><code>call-18</code> · Object not found</div>
          </li>
        </ul>
        <figcaption>Like a request correlation ID, the call ID tells the model which lookup produced each outcome.</figcaption>
      </figure>
      <p>The demo has two failure cases with different meanings. Invalid input is rejected before the tool runs. A missing object is a result the lookup actually returned. A storage timeout would be a third case. For a write tool, a timeout can leave you unsure whether the operation took effect, so a runtime needs more evidence before repeating it.</p>

      <h2>How one exchange becomes a loop</h2>
      <p>Suppose the November report is missing. The model might use that observation to check a different key, if the request gives it a reason to do so. This is the idea that connects tool calling to ReAct. A tool’s observation can inform the next decision. Toolformer studies a different part of the system, using training examples with API calls and results to teach models where tool use helps.</p>
      <p>For a fixed metadata lookup, one exchange is a useful starting point. When the next action genuinely depends on the result, a runner can repeat the exchange within a step budget and stop when the model returns a final answer. The choice between a fixed sequence and model-directed steps is a design decision you can make independently of the tool interface.</p>

      <h2>Key Takeaways</h2>
      <ul>
        <li>A client-executed tool call is a request. The application validates it, checks permissions, and executes it.</li>
        <li>An immutable argument snapshot keeps the input stable between validation and invocation.</li>
        <li>The call ID connects each result to its request, including repeated calls to the same tool.</li>
        <li>A returned result can support a final answer or inform another decision. A runner bounds how long that process continues.</li>
      </ul>
      <h2>References</h2>
      <ul>
        <li><a href="https://developers.openai.com/api/docs/guides/function-calling">OpenAI, Function calling</a></li>
        <li><a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works">Anthropic, How tool use works</a></li>
        <li><a href="https://arxiv.org/abs/2210.03629">Yao et al., ReAct</a></li>
        <li><a href="https://arxiv.org/abs/2302.04761">Schick et al., Toolformer</a></li>
        <li><a href="https://www.anthropic.com/research/building-effective-agents">Anthropic, Building effective agents</a></li>
        <li><a href="https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/">OpenAI, A practical guide to building agents</a></li>
      </ul>
    </article>
  );
}
