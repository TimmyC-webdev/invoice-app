import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Plus, FileText } from 'lucide-react'

const STATUS_STYLES = {
  draft:   'status-draft',
  sent:    'status-sent',
  paid:    'status-paid',
  overdue: 'status-overdue',
}

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('all')
  const navigate = useNavigate()

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('invoices')
        .select('*, clients(name), invoice_items(quantity, unit_price)')
        .order('created_at', { ascending: false })
      setInvoices(data || [])
      setLoading(false)
    }
    load()
  }, [])

  const total = (inv) => {
    const sub = inv.invoice_items?.reduce((s, i) => s + i.quantity * i.unit_price, 0) || 0
    return sub * (1 + (inv.tax_rate || 0) / 100)
  }

  const statuses = ['all', 'draft', 'sent', 'paid', 'overdue']
  const filtered = filter === 'all' ? invoices : invoices.filter(i => i.status === filter)

  if (loading) return <p style={{ color: 'var(--muted)' }}>Loading…</p>

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p className="section-label" style={{ marginBottom: 4 }}>Billing</p>
          <h1 style={{ fontFamily: 'Instrument Serif, serif', fontStyle: 'italic', fontSize: 30, fontWeight: 400, letterSpacing: '-0.01em' }}>Invoices</h1>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/invoices/new')}><Plus size={14} /> New invoice</button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 3, gap: 2, width: 'fit-content' }}>
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
            fontSize: 12, fontWeight: 500, fontFamily: 'Inter, sans-serif',
            background: filter === s ? 'var(--bg)' : 'transparent',
            color: filter === s ? 'var(--text)' : 'var(--muted)',
            transition: 'all 0.15s', textTransform: 'capitalize',
          }}>{s}</button>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 130px 100px 100px', gap: 16, padding: '10px 22px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
          {['Number', 'Client', 'Due date', 'Status', 'Amount'].map(h => (
            <p key={h} style={{ fontSize: 11, fontWeight: 500, color: 'var(--muted)', letterSpacing: '0.04em', textTransform: 'uppercase', textAlign: h === 'Amount' ? 'right' : 'left' }}>{h}</p>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--muted)' }}>
            <FileText size={28} style={{ marginBottom: 10, opacity: 0.3 }} />
            <p style={{ fontSize: 14, fontWeight: 500 }}>No invoices found</p>
          </div>
        ) : filtered.map((inv, i) => (
          <div key={inv.id}
            onClick={() => navigate(`/invoices/${inv.id}`)}
            style={{
              display: 'grid', gridTemplateColumns: '80px 1fr 130px 100px 100px',
              alignItems: 'center', gap: 16,
              padding: '13px 22px',
              borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
              cursor: 'pointer', transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <p style={{ fontFamily: 'Geist Mono, monospace', fontSize: 11, color: 'var(--muted)' }}>#{inv.number}</p>
            <p style={{ fontWeight: 500, fontSize: 13 }}>{inv.clients?.name || '—'}</p>
            <p style={{ fontSize: 12, color: 'var(--muted)' }}>{inv.due_date || '—'}</p>
            <span className={`tag ${STATUS_STYLES[inv.status]}`}>{inv.status}</span>
            <p style={{ fontWeight: 600, fontSize: 13, letterSpacing: '-0.02em', textAlign: 'right' }}>£{total(inv).toFixed(2)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
