type ArticleReadingGuideProps = {
  minutes: number;
  background: string;
};

export default function ArticleReadingGuide({ minutes, background }: ArticleReadingGuideProps) {
  return (
    <p className="article-reading-guide">
      <span>About {minutes} min read</span>
      <span className="article-reading-background">Suggested background · {background}</span>
    </p>
  );
}
