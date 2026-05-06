import { useState } from 'react'
import Home from './components/Home'
import Quiz from './components/Quiz'
import Results from './components/Results'
import questionsData from './data/questions.json'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function App() {
  const [mode, setMode] = useState('home')
  const [questions, setQuestions] = useState([])
  const [testResults, setTestResults] = useState(null)

  const allQuestions = questionsData.questions

  const startTest = () => {
    setQuestions(shuffle(allQuestions).slice(0, 65))
    setTestResults(null)
    setMode('test')
  }

  const startBrowse = () => {
    setQuestions(allQuestions)
    setTestResults(null)
    setMode('browse')
  }

  const finishTest = (results) => {
    setTestResults(results)
    setMode('results')
  }

  const goHome = () => {
    setMode('home')
    setQuestions([])
    setTestResults(null)
  }

  return (
    <div className="app">
      {mode === 'home' && (
        <Home
          onStartTest={startTest}
          onBrowse={startBrowse}
          totalQuestions={allQuestions.length}
        />
      )}
      {(mode === 'test' || mode === 'browse') && (
        <Quiz
          questions={questions}
          mode={mode}
          onFinish={finishTest}
          onHome={goHome}
        />
      )}
      {mode === 'results' && (
        <Results results={testResults} onHome={goHome} onRetry={startTest} />
      )}
    </div>
  )
}
