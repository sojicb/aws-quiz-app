import { useState } from 'react'

function getBestExplanation(question) {
  const { discussions, correctAnswer } = question
  if (!discussions || discussions.length === 0) return null

  // Prefer highest-upvoted comment that agrees with the correct answer
  const matching = discussions.filter(d => d.selectedAnswer === correctAnswer)
  if (matching.length > 0) return matching[0]

  // Otherwise just the top comment
  return discussions[0]
}

function getAllExplanations(question) {
  return question.discussions || []
}

export default function Question({ question, questionIndex, totalQuestions, mode, isFirst, isLast, onNext, onPrev }) {
  const isMulti = question.correctAnswer.length > 1
  const [selected, setSelected] = useState(isMulti ? [] : null)
  const [submitted, setSubmitted] = useState(false)
  const [showAllComments, setShowAllComments] = useState(false)

  const toggleMulti = (letter) => {
    if (submitted) return
    setSelected(prev =>
      prev.includes(letter) ? prev.filter(l => l !== letter) : [...prev, letter]
    )
  }

  const selectSingle = (letter) => {
    if (submitted) return
    setSelected(letter)
  }

  const canSubmit = isMulti ? selected.length === question.correctAnswer.length : selected !== null

  const handleSubmit = () => {
    if (canSubmit) setSubmitted(true)
  }

  const getSelectedString = () => {
    if (isMulti) return [...selected].sort().join('')
    return selected || ''
  }

  const isCorrect = submitted && getSelectedString() === question.correctAnswer

  const choiceState = (letter) => {
    if (!submitted) return selected === letter || (isMulti && selected.includes(letter)) ? 'selected' : ''
    const isCorrectChoice = question.correctAnswer.includes(letter)
    const isSelectedChoice = isMulti ? selected.includes(letter) : selected === letter
    if (isCorrectChoice) return 'correct'
    if (isSelectedChoice && !isCorrectChoice) return 'incorrect'
    return ''
  }

  const handleNext = () => onNext(getSelectedString(), submitted)
  const bestExplanation = submitted ? getBestExplanation(question) : null
  const allExplanations = submitted ? getAllExplanations(question) : []
  const progress = ((questionIndex + 1) / totalQuestions) * 100

  return (
    <div className="question-wrapper">
      <div className="progress-row">
        <div className="progress-label">
          Question {questionIndex + 1} <span className="progress-of">of {totalQuestions}</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-pct">{Math.round(progress)}%</div>
      </div>

      <div className="question-card">
        <div className="question-card-header">
          <span className="q-number">Q#{question.number}</span>
          {isMulti && (
            <span className="multi-hint">Select {question.correctAnswer.length} answers</span>
          )}
          {question.mostVoted && question.mostVoted !== question.correctAnswer && submitted && (
            <span className="most-voted-note">
              Most community voted: <strong>{question.mostVoted}</strong>
            </span>
          )}
        </div>

        <p className="question-text">{question.text}</p>

        <div className="choices">
          {question.choices.map(choice => {
            const state = choiceState(choice.letter)
            return (
              <label
                key={choice.letter}
                className={`choice ${state} ${submitted ? 'done' : ''}`}
                onClick={() => isMulti ? toggleMulti(choice.letter) : selectSingle(choice.letter)}
              >
                <span className="choice-indicator">
                  {isMulti ? (
                    <span className={`checkbox ${(selected.includes(choice.letter)) ? 'checked' : ''}`} />
                  ) : (
                    <span className={`radio ${selected === choice.letter ? 'checked' : ''}`} />
                  )}
                </span>
                <span className="choice-letter">{choice.letter}</span>
                <span className="choice-text">{choice.text}</span>
                {submitted && state === 'correct' && <span className="choice-badge correct-badge">✓ Correct</span>}
                {submitted && state === 'incorrect' && <span className="choice-badge incorrect-badge">✗ Wrong</span>}
              </label>
            )
          })}
        </div>

        {!submitted && (
          <button
            className={`btn btn-submit ${!canSubmit ? 'disabled' : ''}`}
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            Submit Answer
          </button>
        )}

        {!submitted && isMulti && (
          <p className="multi-help">
            {selected.length}/{question.correctAnswer.length} selected
          </p>
        )}

        {submitted && (
          <div className={`feedback-panel ${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}`}>
            <div className="feedback-title">
              {isCorrect
                ? '✅ Correct!'
                : `❌ Incorrect — correct answer: ${question.correctAnswer.split('').join(', ')}`}
            </div>

            {bestExplanation && (
              <div className="explanation">
                <div className="explanation-header">
                  <span>Community Explanation</span>
                  {bestExplanation.selectedAnswer && (
                    <span className="explanation-meta">
                      Selected {bestExplanation.selectedAnswer} · {bestExplanation.upvotes} upvote{bestExplanation.upvotes !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <p className="explanation-text">{bestExplanation.content}</p>
              </div>
            )}

            {allExplanations.length > 1 && (
              <div className="more-comments">
                <button className="btn-ghost small" onClick={() => setShowAllComments(v => !v)}>
                  {showAllComments ? 'Hide' : `Show all ${allExplanations.length} comments`}
                </button>
                {showAllComments && allExplanations.slice(1).map((d, i) => (
                  <div key={i} className="extra-comment">
                    <div className="extra-comment-meta">
                      <strong>{d.author}</strong>
                      {d.selectedAnswer && <span className="sel-ans"> · Selected: {d.selectedAnswer}</span>}
                      <span className="upv"> · {d.upvotes} upvote{d.upvotes !== 1 ? 's' : ''}</span>
                    </div>
                    <p className="extra-comment-text">{d.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="nav-row">
        {!isFirst && mode === 'browse' && (
          <button className="btn btn-outline" onClick={onPrev}>← Previous</button>
        )}
        <div className="nav-spacer" />
        {mode === 'browse' && !isLast && (
          <button className="btn btn-primary" onClick={handleNext}>Next →</button>
        )}
        {mode === 'browse' && isLast && (
          <button className="btn btn-outline" onClick={handleNext}>Back to Home</button>
        )}
        {mode === 'test' && submitted && (
          <button className="btn btn-primary" onClick={handleNext}>
            {isLast ? 'Finish Test' : 'Next →'}
          </button>
        )}
      </div>
    </div>
  )
}
