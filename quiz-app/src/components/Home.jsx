export default function Home({ onStartTest, onBrowse, totalQuestions }) {
  return (
    <div className="home">
      <div className="home-hero">
        <div className="aws-badge">AWS</div>
        <h1>Certified Developer Associate</h1>
        <p className="home-subtitle">{totalQuestions} practice questions with community explanations</p>
      </div>
      <div className="home-options">
        <div className="option-card">
          <div className="option-icon">📝</div>
          <h2>Random Test</h2>
          <p>
            65 randomly selected questions — mirrors the real exam format.
            Get a final score and see which questions you missed.
          </p>
          <div className="option-meta">
            <span className="meta-tag">65 questions</span>
            <span className="meta-tag">130 min timer</span>
            <span className="meta-tag">Pass: 720/1000</span>
          </div>
          <button className="btn btn-primary" onClick={onStartTest}>
            Start Test →
          </button>
        </div>
        <div className="option-card">
          <div className="option-icon">📚</div>
          <h2>Browse All Questions</h2>
          <p>
            Step through all {totalQuestions} questions at your own pace.
            Answer, reveal the solution, and read community explanations.
          </p>
          <div className="option-meta">
            <span className="meta-tag">{totalQuestions} questions</span>
            <span className="meta-tag">Self-paced</span>
            <span className="meta-tag">No score</span>
          </div>
          <button className="btn btn-secondary" onClick={onBrowse}>
            Browse Questions →
          </button>
        </div>
      </div>
    </div>
  )
}
