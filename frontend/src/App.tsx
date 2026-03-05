import { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard'
import TransactionForm from './components/TransactionForm'
import TransactionList from './components/TransactionList'
import BudgetManager from './components/BudgetManager'
import AIPanel from './components/AIPanel'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [refreshKey, setRefreshKey] = useState(0)

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>💰 Personal Finance Manager</h1>
        <nav className="nav-tabs">
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={activeTab === 'transactions' ? 'active' : ''}
            onClick={() => setActiveTab('transactions')}
          >
            Transactions
          </button>
          <button 
            className={activeTab === 'add' ? 'active' : ''}
            onClick={() => setActiveTab('add')}
          >
            Add Transaction
          </button>
          <button 
            className={activeTab === 'budgets' ? 'active' : ''}
            onClick={() => setActiveTab('budgets')}
          >
            Budgets
          </button>
          <button 
            className={activeTab === 'ai' ? 'active' : ''}
            onClick={() => setActiveTab('ai')}
          >
            AI Insights
          </button>
        </nav>
      </header>

      <main className="app-main">
        {activeTab === 'dashboard' && <Dashboard key={refreshKey} />}
        {activeTab === 'transactions' && <TransactionList key={refreshKey} onRefresh={handleRefresh} />}
        {activeTab === 'add' && <TransactionForm onSuccess={handleRefresh} />}
        {activeTab === 'budgets' && <BudgetManager key={refreshKey} />}
        {activeTab === 'ai' && <AIPanel key={refreshKey} />}
      </main>
      </div>
  )
}

export default App


