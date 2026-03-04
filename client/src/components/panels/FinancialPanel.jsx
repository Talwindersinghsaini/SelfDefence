import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, TrendingUp, TrendingDown, Trash2 } from 'lucide-react';
import { useFinancialStore } from '../../stores/dashboardStore.js';
import { PanelWrapper, EmptyState } from '../shared/PanelWrapper.jsx';
import Modal from '../shared/Modal.jsx';

const CATEGORIES = ['housing', 'food', 'transport', 'utilities', 'entertainment', 'health', 'education', 'shopping', 'salary', 'freelance', 'investment', 'other'];

export default function FinancialPanel() {
  const { accounts, transactions, summary, loading, fetch, addAccount, addTransaction, removeAccount, removeTransaction } = useFinancialStore();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { fetch(); }, [fetch]);

  const handleAddAccount = async (e) => {
    e.preventDefault();
    await addAccount(form);
    setModal(null);
    setForm({});
    fetch();
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    await addTransaction({ ...form, date: form.date || new Date().toISOString().split('T')[0] });
    setModal(null);
    setForm({});
    fetch();
  };

  const netWorth = summary?.netWorth || 0;
  const hasData = accounts.length > 0;

  // Build monthly chart data from summary
  const chartData = (summary?.monthlySpending || []).reduce((acc, row) => {
    const existing = acc.find(d => d.month === row.month);
    if (existing) {
      existing[row.type] = row.total;
    } else {
      acc.push({ month: row.month, [row.type]: row.total });
    }
    return acc;
  }, []).reverse();

  return (
    <PanelWrapper
      title="Financial Command"
      icon={DollarSign}
      status={netWorth > 0 ? 'green' : netWorth < 0 ? 'red' : 'amber'}
      loading={loading}
      onAdd={() => setModal('menu')}
      addLabel="Add"
    >
      {!hasData ? (
        <EmptyState icon={DollarSign} message="No financial data yet" actionLabel="Add Account" onAction={() => setModal('account')} />
      ) : (
        <div className="space-y-4">
          {/* Net Worth */}
          <div className="text-center pb-3 border-b border-pds-border">
            <div className="data-label mb-1">Net Worth</div>
            <div className={`big-number ${netWorth >= 0 ? 'text-pds-green' : 'text-pds-red'}`}>
              ${Math.abs(netWorth).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              {netWorth < 0 && <span className="text-sm ml-1">(negative)</span>}
            </div>
            <div className="flex justify-center gap-6 mt-2 text-xs">
              <span className="text-pds-green flex items-center gap-1">
                <TrendingUp size={12} /> Assets: ${(summary?.assets || 0).toLocaleString()}
              </span>
              <span className="text-pds-red flex items-center gap-1">
                <TrendingDown size={12} /> Liabilities: ${(summary?.liabilities || 0).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Chart */}
          {chartData.length > 1 && (
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00e676" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#00e676" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff3b3b" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#ff3b3b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#7d8590' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{ background: '#0d1117', border: '1px solid #21262d', borderRadius: 6, fontSize: 12 }}
                    labelStyle={{ color: '#7d8590' }}
                  />
                  <Area type="monotone" dataKey="income" stroke="#00e676" fill="url(#incomeGrad)" strokeWidth={1.5} />
                  <Area type="monotone" dataKey="expense" stroke="#ff3b3b" fill="url(#expenseGrad)" strokeWidth={1.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Accounts */}
          <div>
            <div className="data-label mb-2">Accounts</div>
            <div className="space-y-1">
              {accounts.map((acc) => (
                <div key={acc.id} className="flex items-center justify-between py-1.5 px-2 rounded bg-pds-bg text-xs group">
                  <div>
                    <span className="text-pds-text">{acc.name}</span>
                    <span className="text-pds-text-dim ml-2">{acc.type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`font-mono font-semibold ${acc.balance >= 0 ? 'text-pds-green' : 'text-pds-red'}`}>
                      ${Math.abs(acc.balance).toLocaleString()}
                    </span>
                    <button onClick={() => { removeAccount(acc.id); fetch(); }} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Transactions */}
          {transactions.length > 0 && (
            <div>
              <div className="data-label mb-2">Recent Transactions</div>
              <div className="space-y-1">
                {transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between py-1 text-xs group">
                    <div>
                      <span className="text-pds-text">{tx.description || tx.category}</span>
                      <span className="text-pds-text-dim ml-2">{tx.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-mono ${tx.type === 'income' ? 'text-pds-green' : 'text-pds-red'}`}>
                        {tx.type === 'income' ? '+' : '-'}${Math.abs(tx.amount).toLocaleString()}
                      </span>
                      <button onClick={() => { removeTransaction(tx.id); fetch(); }} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Menu Modal */}
      <Modal open={modal === 'menu'} onClose={() => setModal(null)} title="Add Financial Data">
        <div className="space-y-2">
          <button onClick={() => { setModal('account'); setForm({ type: 'checking', balance: 0 }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">
            Add Account / Asset
          </button>
          <button onClick={() => { setModal('transaction'); setForm({ type: 'expense', category: 'other', date: new Date().toISOString().split('T')[0] }); }} className="w-full text-left p-3 rounded bg-pds-bg hover:bg-pds-surface-light border border-pds-border text-sm transition-colors">
            Add Transaction
          </button>
        </div>
      </Modal>

      {/* Account Modal */}
      <Modal open={modal === 'account'} onClose={() => setModal(null)} title="Add Account">
        <form onSubmit={handleAddAccount} className="space-y-3">
          <div>
            <label className="data-label block mb-1">Name</label>
            <input className="input-field" placeholder="e.g. Chase Checking" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="data-label block mb-1">Type</label>
            <select className="input-field" value={form.type || 'checking'} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="checking">Checking</option>
              <option value="savings">Savings</option>
              <option value="investment">Investment</option>
              <option value="credit">Credit Card</option>
              <option value="asset">Asset</option>
              <option value="liability">Liability</option>
            </select>
          </div>
          <div>
            <label className="data-label block mb-1">Balance</label>
            <input className="input-field" type="number" step="0.01" value={form.balance ?? 0} onChange={e => setForm({ ...form, balance: parseFloat(e.target.value) })} />
          </div>
          <div>
            <label className="data-label block mb-1">Institution</label>
            <input className="input-field" placeholder="Bank name" value={form.institution || ''} onChange={e => setForm({ ...form, institution: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary w-full">Add Account</button>
        </form>
      </Modal>

      {/* Transaction Modal */}
      <Modal open={modal === 'transaction'} onClose={() => setModal(null)} title="Add Transaction">
        <form onSubmit={handleAddTransaction} className="space-y-3">
          <div>
            <label className="data-label block mb-1">Description</label>
            <input className="input-field" placeholder="What was this for?" value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="data-label block mb-1">Amount</label>
              <input className="input-field" type="number" step="0.01" value={form.amount ?? ''} onChange={e => setForm({ ...form, amount: parseFloat(e.target.value) })} required />
            </div>
            <div>
              <label className="data-label block mb-1">Type</label>
              <select className="input-field" value={form.type || 'expense'} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="data-label block mb-1">Category</label>
              <select className="input-field" value={form.category || 'other'} onChange={e => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="data-label block mb-1">Date</label>
              <input className="input-field" type="date" value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">Add Transaction</button>
        </form>
      </Modal>
    </PanelWrapper>
  );
}
