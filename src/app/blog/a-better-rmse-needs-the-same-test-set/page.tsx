import type { Metadata } from "next";
import Link from "next/link";
import ArticleReadingGuide from "../../../components/ArticleReadingGuide";
import "../why-cloud-systems-separate-control-plane-and-data-plane/article.css";

const title = "A Better RMSE Needs the Same Test Set";
const description = "A Spark recommender can report a low error while skipping some ratings. Compare ALS and a baseline on the same scored rows, with prediction coverage in view.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog/a-better-rmse-needs-the-same-test-set" },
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
      <Link className="text-link" href="/blog#ai-infrastructure">AI Infrastructure</Link>
      <h1>{title}</h1>
      <ArticleReadingGuide minutes={7} background="Introductory programming and arithmetic" />
      <p><em>{description}</em></p>
      <p className="article-byline">Arun Rajan · Published <time dateTime="2026-12-03">December 3, 2026</time></p>
      <p>The saved output from the original Spark recommender notebook reports a root mean square error, or RMSE, of 0.9342 rating points. The old README compared it with the Cinematch score it cited for the Netflix Prize. Looking at the evaluator, I’d start with a different question. Which ratings were included in that number?</p>
      <p>The notebook joined the predictions to the probe ratings by user and movie. An inner join keeps pairs that appear on both sides. If the model produced no prediction for a pair, the evaluator had no error term for it. The notebook reports the resulting error, but gives the reader no coverage count. That makes it difficult to tell whether two scores describe the same work.</p>
      <h2>Give the model part of the matrix</h2>
      <p>A row in the input says one user rated one movie. In this illustrative example, you can picture the rows as a table with users down the side and movies across the top. Most users have rated only a few movies. A blank cell means there is no observed rating for that pair.</p>
      <div className="legacy-table"><table><thead><tr><th scope="col">Viewer</th><th scope="col">Train story</th><th scope="col">Space drama</th><th scope="col">City comedy</th></tr></thead><tbody><tr><td>User 1</td><td>5</td><td>4</td><td>Held out</td></tr><tr><td>User 2</td><td>4</td><td></td><td>2</td></tr><tr><td>User 3</td><td></td><td>2</td><td>5</td></tr></tbody></table></div>
      <p>The held-out cell has a real rating that we deliberately keep from training. A blank cell has no rating to check against a prediction. That difference determines what belongs in the evaluation.</p>
      <p>The original notebook trained with Spark’s alternating least squares (ALS) implementation. ALS learns a short vector for each user and each movie. The prediction comes from combining the two vectors, usually written as a dot product. Training alternates between updating the user vectors while treating movie vectors as fixed, and updating movie vectors while holding the user vectors fixed. We only give it the ratings in the training set.</p>
      <figure><div className="node cp">Observed ratings</div><div className="twocol"><section><strong>Training pairs</strong><div className="node">Fit user and movie vectors with ALS</div></section><section><strong>Holdout pairs</strong><div className="node">Set aside their observed ratings</div></section></div><div className="down" aria-hidden="true">↓</div><div className="node dp">Use learned vectors to predict for holdout IDs</div><figcaption>The held-out ratings become labels for evaluation. Training only uses the training pairs.</figcaption></figure>
      <h2>Find the one rating the model can’t score</h2>
      <p>The port uses synthetic ratings. It starts with complete ratings for 24 users and 16 movies before holding some back. It gives some users a preference for one group of movies and other users the opposite preference, then holds out a deterministic set of user/movie pairs. It also puts one deliberate cold-start case in the holdout. User 99 has no rating in training. There is no learned user vector to combine with a movie vector for that pair.</p>
      <figure><div className="node cp">78 observed ratings held out</div><div className="down" aria-hidden="true">↓</div><div className="twocol"><section><strong>77 pairs with predictions</strong><div className="node dp">Enter both the ALS and baseline RMSE calculations</div></section><section><strong>1 pair with an unseen user</strong><div className="node">Counts in coverage but has no ALS error term</div></section></div><figcaption>Both error values use the same 77 rows. Coverage still uses all 78.</figcaption></figure>
      <p>The baseline predicts the mean rating from training. The comparison evaluates it on the same rows as ALS so the error numbers describe the same set of pairs. We report how many holdout rows ALS scored alongside its error. A real recommender would also have to decide what to do for the missing user, perhaps use a popularity or mean-rating fallback, and measure that whole system separately.</p>
      <h2>Read the score and its denominator together</h2>
      <p>RMSE takes the prediction error for each scored pair, squares it, averages those squares, and takes the square root. Squaring means a few large misses affect the number strongly. Taking the square root puts the result back in units of ratings. It is an error on the rows actually scored.</p>
      <p>One local Java 17 / PySpark run produced:</p>
      <pre className="legacy-output" tabIndex={0}><code>{"Held out: 78; scored: 77; coverage: 98.7%\nTraining mean baseline RMSE on scored rows: 1.1566\nALS RMSE on the same rows: 0.2103"}</code></pre>
      <p>The synthetic data deliberately has structure a small factor model can learn. Those figures describe how well the model recovered useful structure in this synthetic fixture.</p>
      <p>The small CSV example in the port makes the opposite outcome easy to see. ALS scored one of the two holdout rows and had an error of 1.2573 on that row. The training-mean baseline had an error of 1.1250 on the same row. One row tells us little about model quality. It is enough to show why the baseline belongs beside the ALS score.</p>
      <p>The old notebook’s number came from a different dataset and a different evaluation path. It also changed more than one model setting between the runs discussed in the README. The new experiment isolates the evaluation mechanics. It shows why a lower error matters only after you know that the models were asked to predict the same rows.</p>
      <h2>Run the demo</h2><p>Use the setup steps in the project README, then run the example from the project directory.</p><pre className="legacy-output" tabIndex={0}><code>{"python -m pip install -r requirements.txt\npython evaluate.py"}</code></pre><p><a href="https://github.com/arunrajanwork/spark-als-evaluation-demo">Source and setup instructions</a>.</p><h2>Key Takeaways</h2>
      <ul><li>A held-out rating is a known outcome that the model must not see during training.</li><li>Compare the model and baseline on the same scored rows and report prediction coverage.</li><li>A historical score can be useful evidence of a run without establishing a fair comparison to an external benchmark.</li></ul>
      <h2>References</h2>
      <ul><li><a href="https://github.com/arunrajansharma/NetflixPrize_Spark">Original Netflix Prize Spark notebook</a></li><li><a href="https://spark.apache.org/docs/3.5.8/ml-collaborative-filtering.html">Spark 3.5.8 collaborative filtering documentation</a></li></ul>
    </article>
  );
}
