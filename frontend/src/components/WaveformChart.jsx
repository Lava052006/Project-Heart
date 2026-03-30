import React, { useState, useCallback } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceArea, ReferenceLine,
} from 'recharts'

/**
 * Interactive waveform with XAI heatmap overlay and zoom slider
 */
export default function WaveformChart({ signal = [], xaiWeights = [], showXai = false }) {
  const [refArea, setRefArea] = useState({ left: '', right: '' })
  const [domain,  setDomain]  = useState([0, signal.length - 1])
  const [zooming, setZooming] = useState(false)

  const data = signal.map((v, i) => ({
    i,
    value: parseFloat(v.toFixed(4)),
    xai:   xaiWeights[i] ?? 0,
  }))

  const sliced = data.slice(domain[0], domain[1] + 1)

  const handleMouseDown = (e) => {
    if (e?.activeLabel === undefined) return
    setRefArea({ left: e.activeLabel, right: '' })
    setZooming(true)
  }

  const handleMouseMove = (e) => {
    if (zooming && e?.activeLabel !== undefined) {
      setRefArea(p => ({ ...p, right: e.activeLabel }))
    }
  }

  const handleMouseUp = () => {
    if (!zooming) return
    setZooming(false)
    const { left, right } = refArea
    if (left === '' || right === '' || left === right) {
      setRefArea({ left: '', right: '' })
      return
    }
    const l = Math.min(Number(left), Number(right))
    const r = Math.max(Number(left), Number(right))
    setDomain([l, r])
    setRefArea({ left: '', right: '' })
  }

  const resetZoom = () => setDomain([0, signal.length - 1])

  // XAI heatmap: highlight top-30% active regions
  const threshold = showXai ? 0.6 : 1.1
  const hotRegions = []
  if (showXai && xaiWeights.length) {
    let start = null
    xaiWeights.forEach((w, i) => {
      if (w >= threshold && start === null) start = i
      if (w < threshold && start !== null) {
        hotRegions.push({ x1: start, x2: i - 1 })
        start = null
      }
    })
    if (start !== null) hotRegions.push({ x1: start, x2: xaiWeights.length - 1 })
  }

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Drag on chart to zoom · Showing samples {domain[0]}–{domain[1]}
        </span>
        {(domain[0] !== 0 || domain[1] !== signal.length - 1) && (
          <button onClick={resetZoom} style={{
            fontSize: 12, color: 'var(--accent)', background: 'none',
            border: '1px solid var(--accent)', borderRadius: 6,
            padding: '3px 10px', cursor: 'pointer'
          }}>Reset Zoom</button>
        )}
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart
          data={sliced}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
        >
          <CartesianGrid stroke="#F3F4F6" vertical={false} />
          <XAxis dataKey="i" tick={{ fontSize: 11 }} tickLine={false}
                 label={{ value: 'Sample', position: 'insideBottomRight', offset: -4, fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} width={42} />
          <Tooltip
            contentStyle={{ borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 12 }}
            formatter={(v) => [v.toFixed(4), 'Amplitude']}
            labelFormatter={(l) => `Sample #${l}`}
          />

          {/* XAI hot regions */}
          {hotRegions.map((r, i) => (
            <ReferenceArea
              key={i}
              x1={r.x1} x2={r.x2}
              fill="rgba(239,68,68,0.15)"
              stroke="rgba(239,68,68,0.35)"
              strokeWidth={1}
            />
          ))}

          {/* Zoom selection */}
          {zooming && refArea.left && refArea.right && (
            <ReferenceArea
              x1={refArea.left} x2={refArea.right}
              stroke="var(--accent)" fill="rgba(13,148,136,0.08)"
            />
          )}

          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: 'var(--accent)' }}
            animationDuration={800}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
