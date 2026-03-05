import { useState, useEffect } from 'react'
import api from '../api/client'
import { format } from 'date-fns'

interface Transaction {
  id: number
  amount: number
  description: string
  category: string
  transaction_type: 'income' | 'expense'
  date: string
}

interface TransactionListProps {
  onRefresh?: () => void
}

export default function TransactionList({ onRefresh }: TransactionListProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [editForm, setEditForm] = useState({ amount: '', description: '', category: '', transaction_type: 'expense' as 'income' | 'expense', date: '' })
  const [categories, setCategories] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchTransactions()
  }, [filter, search, startDate, endDate])

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 400)
    return () => clearTimeout(t)
  }, [searchInput])

  useEffect(() => {
    if (editing) {
      setEditForm({
        amount: String(editing.amount),
        description: editing.description,
        category: editing.category,
        transaction_type: editing.transaction_type,
        date: editing.date.split('T')[0]
      })
      fetchCategoriesForEdit(editing.transaction_type)
    }
  }, [editing])

  const fetchCategoriesForEdit = async (type: 'income' | 'expense') => {
    try {
      const response = await api.get(`/categories?transaction_type=${type}`)
      setCategories(response.data.map((c: { name: string }) => c.name))
    } catch {
      setCategories([])
    }
  }

  const fetchTransactions = async () => {
    try {
      setLoading(true)
      const params: Record<string, string> = {}
      if (filter !== 'all') params.transaction_type = filter
      if (search) params.search = search
      if (startDate) params.start_date = startDate
      if (endDate) params.end_date = endDate
      const response = await api.get('/transactions', { params })
      setTransactions(response.data)
    } catch (error) {
      console.error('Error fetching transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (t: Transaction) => {
    setEditing(t)
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    setSaving(true)
    try {
      await api.put(`/transactions/${editing.id}`, {
        amount: parseFloat(editForm.amount),
        description: editForm.description,
        category: editForm.category || (editForm.transaction_type === 'income' ? 'Salary' : 'General'),
        transaction_type: editForm.transaction_type,
        date: new Date(editForm.date).toISOString()
      })
      setEditing(null)
      fetchTransactions()
      if (onRefresh) onRefresh()
    } catch (error: any) {
      const d = error.response?.data?.detail
      let msg = 'Failed to update transaction'
      if (Array.isArray(d) && d.length > 0) {
        msg = d.map((x: { msg?: string }) => x.msg || JSON.stringify(x)).join('. ')
      } else if (typeof d === 'string') msg = d
      alert(msg)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClick = (id: number) => {
    setDeleteConfirmId(id)
  }

  const handleDeleteConfirm = async () => {
    if (deleteConfirmId == null) return
    setDeleting(true)
    try {
      await api.delete(`/transactions/${deleteConfirmId}`)
      setDeleteConfirmId(null)
      fetchTransactions()
      if (onRefresh) onRefresh()
    } catch (error) {
      console.error('Error deleting transaction:', error)
      alert('Failed to delete transaction')
    } finally {
      setDeleting(false)
    }
  }

  const handleDeleteCancel = () => {
    setDeleteConfirmId(null)
  }

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      alert('No transactions to export')
      return
    }
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount']
    const rows = transactions.map(t => [
      t.date.split('T')[0],
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.category,
      t.transaction_type,
      t.amount.toFixed(2)
    ])
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  if (loading) {
    return <div className="loading">Loading transactions...</div>
  }

  return (
    <div className="card">
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <h2>Transactions</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select value={filter} onChange={(e) => setFilter(e.target.value as any)} style={{ padding: '0.5rem', borderRadius: '8px', border: '2px solid #e0e0e0' }}>
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <button type="button" className="btn" style={{ background: '#e8f5e9', color: '#2e7d32' }} onClick={handleExportCSV} disabled={transactions.length === 0}>
              Export CSV
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search description or category..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', border: '2px solid #e0e0e0', minWidth: '200px' }}
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.9rem', color: '#555' }}>
            From
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid #e0e0e0' }} />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.9rem', color: '#555' }}>
            To
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: '0.35rem', borderRadius: '6px', border: '1px solid #e0e0e0' }} />
          </label>
          {(search || startDate || endDate) && (
            <button type="button" className="btn" style={{ background: '#f5f5f5', color: '#666' }} onClick={() => { setSearchInput(''); setSearch(''); setStartDate(''); setEndDate(''); }}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {transactions.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666', padding: '2rem' }}>No transactions found</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Date</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Description</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Category</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Amount</th>
                <th style={{ padding: '1rem', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '1rem' }}>{format(new Date(transaction.date), 'MMM dd, yyyy')}</td>
                  <td style={{ padding: '1rem' }}>{transaction.description}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      background: transaction.transaction_type === 'income' ? '#43e97b' : '#f5576c',
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.875rem'
                    }}>
                      {transaction.category}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', color: transaction.transaction_type === 'income' ? '#43e97b' : '#f5576c' }}>
                    {transaction.transaction_type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleEdit(transaction)}
                      style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', marginRight: '0.5rem' }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={() => handleDeleteClick(transaction.id)}
                      style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => !saving && setEditing(null)}>
          <div className="card" style={{ maxWidth: '420px', width: '90%', margin: 0 }} onClick={e => e.stopPropagation()}>
            <h2>Edit Transaction</h2>
            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label>Type</label>
                <select
                  value={editForm.transaction_type}
                  onChange={e => { setEditForm(f => ({ ...f, transaction_type: e.target.value as 'income' | 'expense' })); fetchCategoriesForEdit(e.target.value as 'income' | 'expense') }}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div className="form-group">
                <label>Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={editForm.amount}
                  onChange={e => setEditForm(f => ({ ...f, amount: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  value={editForm.description}
                  onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  value={editForm.category}
                  onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}
                  list="edit-categories"
                />
                <datalist id="edit-categories">
                  {categories.map(cat => <option key={cat} value={cat} />)}
                </datalist>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={editForm.date}
                  onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button type="button" className="btn" style={{ background: '#e0e0e0', color: '#333' }} onClick={() => setEditing(null)} disabled={saving}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirmId != null && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={handleDeleteCancel}>
          <div className="card" style={{ maxWidth: '360px', width: '90%', margin: 0 }} onClick={e => e.stopPropagation()}>
            <h2>Delete transaction?</h2>
            <p style={{ margin: '0 0 1.25rem 0', color: '#555' }}>
              Are you sure you want to delete this transaction? This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDeleteConfirm}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Confirm'}
              </button>
              <button
                type="button"
                className="btn"
                style={{ background: '#e0e0e0', color: '#333' }}
                onClick={handleDeleteCancel}
                disabled={deleting}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


