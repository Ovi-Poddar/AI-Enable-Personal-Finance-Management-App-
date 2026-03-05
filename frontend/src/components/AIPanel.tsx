import { useState, useEffect } from 'react'
import api from '../api/client'

export default function AIPanel() {
  const [summary, setSummary] = useState<string>('')
  const [suggestions, setSuggestions] = useState<string>('')
  const [loading, setLoading] = useState({ summary: false, suggestions: false })
  const [period, setPeriod] = useState('month')

  const fetchAISummary = async () => {
    try {
      setLoading(prev => ({ ...prev, summary: true }))
      const response = await api.get(`/ai/summary?period=${period}`)
      setSummary(response.data.summary)
    } catch (error: any) {
      const d = error.response?.data
      const msg = (typeof d?.detail === 'string' ? d.detail : Array.isArray(d?.detail) ? d.detail.map((x: any) => x?.msg || JSON.stringify(x)).join(', ') : d?.detail) || d?.summary || error.message || 'Failed to generate summary'
      setSummary(`Error: ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`)
    } finally {
      setLoading(prev => ({ ...prev, summary: false }))
    }
  }

  const fetchAISuggestions = async () => {
    try {
      setLoading(prev => ({ ...prev, suggestions: true }))
      const response = await api.get(`/ai/suggestions?period=${period}`)
      setSuggestions(response.data.suggestions)
    } catch (error: any) {
      const d = error.response?.data
      const msg = (typeof d?.detail === 'string' ? d.detail : Array.isArray(d?.detail) ? d.detail.map((x: any) => x?.msg || JSON.stringify(x)).join(', ') : d?.detail) || d?.suggestions || error.message || 'Failed to generate suggestions'
      setSuggestions(`Error: ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`)
    } finally {
      setLoading(prev => ({ ...prev, suggestions: false }))
    }
  }

  useEffect(() => {
    fetchAISummary()
    fetchAISuggestions()
  }, [period])

  return (
    <div>
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>🤖 AI Financial Summary</h2>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', border: '2px solid #e0e0e0' }}>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
        </div>

        {loading.summary ? (
          <div className="loading">Generating AI summary...</div>
        ) : (
          <div style={{
            background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
            padding: '1.5rem',
            borderRadius: '12px',
            lineHeight: '1.8',
            whiteSpace: 'pre-wrap'
          }}>
            {summary || 'No summary available'}
          </div>
        )}

        <button
          className="btn btn-primary"
          onClick={fetchAISummary}
          disabled={loading.summary}
          style={{ marginTop: '1rem' }}
        >
          {loading.summary ? 'Generating...' : 'Refresh Summary'}
        </button>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>💡 AI Suggestions</h2>
        </div>

        {loading.suggestions ? (
          <div className="loading">Generating AI suggestions...</div>
        ) : (
          <div style={{
            background: 'linear-gradient(135deg, #43e97b15 0%, #38f9d715 100%)',
            padding: '1.5rem',
            borderRadius: '12px',
            lineHeight: '1.8',
            whiteSpace: 'pre-wrap'
          }}>
            {suggestions || 'No suggestions available'}
          </div>
        )}

        <button
          className="btn btn-primary"
          onClick={fetchAISuggestions}
          disabled={loading.suggestions}
          style={{ marginTop: '1rem' }}
        >
          {loading.suggestions ? 'Generating...' : 'Refresh Suggestions'}
        </button>
      </div>
    </div>
  )
}


