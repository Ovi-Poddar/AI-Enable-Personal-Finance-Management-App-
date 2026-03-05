import { useState, useEffect } from 'react'
import api from '../api/client'

interface Budget {
  id: number
  category: string
  amount: number
  period: string
}

export default function BudgetManager() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ category: '', amount: '', period: 'monthly' })
  const [editingId, setEditingId] = useState<number | null>(null)

  useEffect(() => {
    fetchBudgets()
  }, [])

  const fetchBudgets = async () => {
    try {
      setLoading(true)
      const response = await api.get('/budgets')
      setBudgets(response.data)
    } catch (error) {
      console.error('Error fetching budgets:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        await api.put(`/budgets/${editingId}`, formData)
      } else {
        await api.post('/budgets', formData)
      }
      setShowForm(false)
      setFormData({ category: '', amount: '', period: 'monthly' })
      setEditingId(null)
      fetchBudgets()
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Failed to save budget')
    }
  }

  const handleEdit = (budget: Budget) => {
    setFormData({
      category: budget.category,
      amount: budget.amount.toString(),
      period: budget.period
    })
    setEditingId(budget.id)
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this budget?')) {
      return
    }
    try {
      await api.delete(`/budgets/${id}`)
      fetchBudgets()
    } catch (error) {
      alert('Failed to delete budget')
    }
  }

  if (loading) {
    return <div className="loading">Loading budgets...</div>
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Budget Manager</h2>
        <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ category: '', amount: '', period: 'monthly' }) }}>
          {showForm ? 'Cancel' : 'Add Budget'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f9f9f9', borderRadius: '8px' }}>
          <div className="form-group">
            <label>Category</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              required
              placeholder="e.g., Food, Transport"
            />
          </div>
          <div className="form-group">
            <label>Amount</label>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
              placeholder="0.00"
            />
          </div>
          <div className="form-group">
            <label>Period</label>
            <select
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.target.value })}
              required
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">
            {editingId ? 'Update Budget' : 'Create Budget'}
          </button>
        </form>
      )}

      {budgets.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666', padding: '2rem' }}>No budgets set. Create one to get started!</p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {budgets.map((budget) => (
            <div key={budget.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', background: '#f9f9f9', borderRadius: '8px' }}>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.5rem' }}>{budget.category}</div>
                <div style={{ color: '#666' }}>
                  ${budget.amount.toFixed(2)} / {budget.period}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => handleEdit(budget)} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                  Edit
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete(budget.id)} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}


