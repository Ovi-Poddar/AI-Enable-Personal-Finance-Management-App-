import { useState, useEffect } from 'react'
import api from '../api/client'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface Summary {
  total_income: number
  total_expenses: number
  net_balance: number
  transactions_count: number
  top_categories: Array<{ category: string; amount: number }>
  period: string
}

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [period, setPeriod] = useState('month')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchSummary()
  }, [period])

  const fetchSummary = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.get(`/summary?period=${period}`)
      setSummary(response.data)
    } catch (err: any) {
      console.error('Error fetching summary:', err)
      const msg = err.response?.data?.detail || err.message || 'Failed to load dashboard data'
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg))
      setSummary(null)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading dashboard...</div>
  }

  if (error || !summary) {
    return (
      <div className="card">
        <div className="error" style={{ marginBottom: '1rem' }}>
          {error || 'Failed to load dashboard data'}
        </div>
        <button type="button" className="btn btn-primary" onClick={fetchSummary}>Retry</button>
      </div>
    )
  }

  const chartData = summary.top_categories.map(cat => ({
    name: cat.category,
    amount: cat.amount
  }))

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>Financial Overview</h2>
          <select value={period} onChange={(e) => setPeriod(e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', border: '2px solid #e0e0e0' }}>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '1.5rem', borderRadius: '12px', color: 'white' }}>
            <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Total Income</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>${summary.total_income.toFixed(2)}</div>
          </div>
          <div style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', padding: '1.5rem', borderRadius: '12px', color: 'white' }}>
            <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Total Expenses</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>${summary.total_expenses.toFixed(2)}</div>
          </div>
          <div style={{ background: summary.net_balance >= 0 ? 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' : 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', padding: '1.5rem', borderRadius: '12px', color: 'white' }}>
            <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Net Balance</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>${summary.net_balance.toFixed(2)}</div>
          </div>
          <div style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', padding: '1.5rem', borderRadius: '12px', color: 'white' }}>
            <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Transactions</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{summary.transactions_count}</div>
          </div>
        </div>

        {chartData.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Top Spending Categories</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                <Legend />
                <Bar dataKey="amount" fill="#667eea" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

