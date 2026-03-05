import { useState, useEffect } from 'react'
import api from '../api/client'

interface TransactionFormProps {
  onSuccess: () => void
}

export default function TransactionForm({ onSuccess }: TransactionFormProps) {
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('expense')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    fetchCategories()
  }, [transactionType])

  const fetchCategories = async () => {
    try {
      const response = await api.get(`/categories?transaction_type=${transactionType}`)
      setCategories(response.data.map((c: any) => c.name))
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      await api.post('/transactions', {
        amount: parseFloat(amount),
        description,
        category: category || (transactionType === 'income' ? 'Salary' : 'General'),
        transaction_type: transactionType,
        date: new Date(date).toISOString()
      })
      setMessage({ type: 'success', text: 'Transaction added successfully!' })
      setAmount('')
      setDescription('')
      setCategory('')
      setDate(new Date().toISOString().split('T')[0])
      setTimeout(() => {
        onSuccess()
      }, 1000)
    } catch (error: any) {
      const d = error.response?.data?.detail
      let text = 'Failed to add transaction'
      if (Array.isArray(d) && d.length > 0) {
        text = d.map((x: { msg?: string }) => x.msg || JSON.stringify(x)).join('. ')
      } else if (typeof d === 'string') {
        text = d
      }
      setMessage({ type: 'error', text })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h2>Add Transaction</h2>
      {message && (
        <div className={message.type === 'success' ? 'success' : 'error'}>
          {message.text}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Type</label>
          <select value={transactionType} onChange={(e) => setTransactionType(e.target.value as 'income' | 'expense')}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>

        <div className="form-group">
          <label>Amount</label>
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="0.00"
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            placeholder="Transaction description"
          />
        </div>

        <div className="form-group">
          <label>Category</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={transactionType === 'income' ? 'Salary, Freelance, etc.' : 'Food, Transport, etc.'}
            list="categories"
          />
          <datalist id="categories">
            {categories.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
        </div>

        <div className="form-group">
          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Adding...' : 'Add Transaction'}
        </button>
      </form>
    </div>
  )
}


