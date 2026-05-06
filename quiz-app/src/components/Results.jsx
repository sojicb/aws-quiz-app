export default function Results({ results, onHome, onRetry }) {
  const { total, correct, answers } = results
  const pct = Math.round((correct / total) * 100)
  const passed = pct >= 72  // scaled 720/1000 ≈ 72% raw
  const wrong = answers.filter(a => !a.correct)

  return (
    <div className="results-wrapper">
      <div className="results-card">
        <h1 className="results-title">{results.timedOut ? '⏱ Time\'s Up!' : 'Test Complete'}</h1>

        <div className={`score-circle ${passed ? 'score-pass' : 'score-fail'}`}>
          <div className="score-pct">{pct}%</div>
          <div className="score-verdict">{passed ? 'PASSED' : 'FAILED'}</div>
        </div>

        <div className="score-breakdown">
          <div className="score-stat">
            <span className="stat-num stat-correct">{correct}</span>
            <span className="stat-label">Correct</span>
          </div>
          <div className="score-divider" />
          <div className="score-stat">
            <span className="stat-num stat-wrong">{total - correct}</span>
            <span className="stat-label">Wrong</span>
          </div>
          <div className="score-divider" />
          <div className="score-stat">
            <span className="stat-num">{total}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>

        <p className="pass-note">Passing score: 720 / 1000 (scaled) · 50 scored + 15 unscored questions</p>

        <div className="results-actions">
          <button className="btn btn-primary" onClick={onRetry}>Try Again</button>
          <button className="btn btn-outline" onClick={onHome}>Home</button>
        </div>
      </div>

      {wrong.length > 0 && (
        <div className="missed-section">
          <h2 className="missed-title">Missed Questions ({wrong.length})</h2>
          <div className="missed-list">
            {wrong.map((ans, i) => (
              <div key={i} className="missed-item">
                <div className="missed-header">
                  <span className="missed-qnum">Q#{ans.question.number}</span>
                  <span className="missed-answers">
                    Your answer: <span className="ans-wrong">{ans.selected || '—'}</span>
                    &nbsp;·&nbsp;
                    Correct: <span className="ans-correct">{ans.question.correctAnswer}</span>
                  </span>
                </div>
                <p className="missed-text">{ans.question.text.length > 150 ? ans.question.text.slice(0, 150) + '…' : ans.question.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
