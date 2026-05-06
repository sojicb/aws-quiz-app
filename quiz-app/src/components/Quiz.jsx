import { useState, useEffect, useRef } from 'react'
import Question from './Question'

const TEST_SECONDS = 130 * 60

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0')
  const s = (secs % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function Quiz({ questions, mode, onFinish, onHome }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [timeLeft, setTimeLeft] = useState(TEST_SECONDS)
  const timerRef = useRef(null)

  useEffect(() => {
    if (mode !== 'test') return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current)
          onFinish({ total: questions.length, correct: answers.filter(a => a.correct).length, answers, timedOut: true })
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [mode]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleNext = (selectedAnswer, wasSubmitted) => {
    const q = questions[currentIndex]
    const updatedAnswers = wasSubmitted
      ? [...answers, { question: q, selected: selectedAnswer, correct: selectedAnswer === q.correctAnswer }]
      : answers

    if (currentIndex >= questions.length - 1) {
      if (mode === 'test') {
        clearInterval(timerRef.current)
        onFinish({ total: questions.length, correct: updatedAnswers.filter(a => a.correct).length, answers: updatedAnswers })
      } else {
        onHome()
      }
    } else {
      setAnswers(updatedAnswers)
      setCurrentIndex(i => i + 1)
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(i => i - 1)
  }

  const isWarning = mode === 'test' && timeLeft <= 10 * 60
  const isCritical = mode === 'test' && timeLeft <= 5 * 60

  return (
    <div className="quiz-wrapper">
      <div className="quiz-topbar">
        <button className="btn-ghost" onClick={onHome}>← Home</button>
        <span className={`mode-badge ${mode === 'test' ? 'mode-test' : 'mode-browse'}`}>
          {mode === 'test' ? '📝 Test Mode' : '📚 Browse Mode'}
        </span>
        {mode === 'test' && (
          <>
            <span className="topbar-score">
              {answers.filter(a => a.correct).length} / {answers.length} correct
            </span>
            <span className={`timer ${isWarning ? 'timer-warning' : ''} ${isCritical ? 'timer-critical' : ''}`}>
              ⏱ {formatTime(timeLeft)}
            </span>
          </>
        )}
      </div>
      <Question
        key={`${mode}-${currentIndex}`}
        question={questions[currentIndex]}
        questionIndex={currentIndex}
        totalQuestions={questions.length}
        mode={mode}
        isFirst={currentIndex === 0}
        isLast={currentIndex === questions.length - 1}
        onNext={handleNext}
        onPrev={handlePrev}
      />
    </div>
  )
}
