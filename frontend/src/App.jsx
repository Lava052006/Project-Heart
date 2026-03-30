import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import UploadHero from './components/UploadHero'
import ResultsDashboard from './components/ResultsDashboard'

export default function App() {
  const [result, setResult] = useState(null)
  const [error,  setError]  = useState(null)

  const handleResult = (data) => {
    setError(null)
    setResult(data)
  }

  const handleError = (msg) => {
    setError(msg)
  }

  const handleReset = () => {
    setResult(null)
    setError(null)
  }

  return (
    <div className="app-shell">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="logo">
          <div className="logo-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M3 12h3l3-9 4 18 3-9h5"
                    stroke="white" strokeWidth="2.2"
                    strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="logo-text">Heart<span>Safe</span> AI</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="header-badge">Research Prototype</span>
          {result && (
            <button
              onClick={handleReset}
              style={{
                fontSize: 13, fontWeight: 500,
                color: 'var(--accent)', background: 'var(--accent-light)',
                border: 'none', borderRadius: 8,
                padding: '7px 16px', cursor: 'pointer',
              }}
            >
              ← New Analysis
            </button>
          )}
        </div>
      </header>

      {/* ── Main ── */}
      <main className="main-content">
        {/* Global error */}
        {error && (
          <motion.div
            className="error-banner"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span>❌</span> {error}
            <button
              onClick={() => setError(null)}
              style={{ marginLeft: 'auto', background:'none', border:'none', cursor:'pointer', color:'#991B1B' }}
            >✕</button>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <UploadHero onResult={handleResult} onError={handleError} />
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <ResultsDashboard result={result} onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}
