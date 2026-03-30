import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { FileText, TrendingUp, Clock, AlertCircle, ArrowUpRight } from 'lucide-react'

const STATUS_STYLES = {
  draft: 'status-draft',
  sent: 'status-sent',
  paid: 'status-paid',
  overdue: 'status-overdue',
}

export default function Dashboard() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('invoices')
        .select('*, clients(name), invoice_items(quantity, unit_price)')
        .order('created_at', { ascending: false })

      setInvoices(data || [])
      setLoading(false)
    }

    fetch()
  }, [])

  const total = (inv) =>
    inv.invoice_items?.reduce((sum, item) => sum + item.quantity * item.unit_price, 0) || 0

  const withTax = (inv) => total(inv) * (1 + (inv.tax_rate || 0) / 100)

  const totalEarned = invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + withTax(i), 0)

  const totalOutstanding = invoices
    .filter((i) => i.status === 'sent')
    .reduce((sum, i) => sum + withTax(i), 0)

  const totalOverdue = invoices
    .filter((i) => i.status === 'overdue')
    .reduce((sum, i) => sum + withTax(i), 0)

  const totalDraft = invoices.filter((i) => i.status === 'draft').length

  const stats = [
    {
      label: 'Total earned',
      value: `£${totalEarned.toFixed(2)}`,
      icon: TrendingUp,
      color: '#16A34A',
    },
    {
      label: 'Outstanding',
      value: `£${totalOutstanding.toFixed(2)}`,
      icon: Clock,
      color: '#2563EB',
    },
    {
      label: 'Overdue',
      value: `£${totalOverdue.toFixed(2)}`,
      icon: AlertCircle,
      color: '#DC2626',
    },
    {
      label: 'Drafts',
      value: totalDraft,
      icon: FileText,
      color: '#6B7280',
    },
  ]

  const recent = invoices.slice(0, 5)

  if (loading) return <p style={{ color: 'var(--muted)' }}>Loading…</p>

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <p style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 5 }}>
          {new Date().toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
        <h1
          style={{
            fontFamily: 'Instrument Serif, serif',
            fontStyle: 'italic',
            fontSize: 30,
            fontWeight: 400,
            letterSpacing: '-0.01em',
          }}
        >
          Dashboard
        </h1>
      </div>

      <div className="stats-grid-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card" style={{ padding: '18px 20px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 12,
              }}
            >
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: 'var(--muted)',
                }}
              >
                {label}
              </p>

              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 7,
                  background: color + '12',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={13} color={color} strokeWidth={2} />
              </div>
            </div>

            <p
              style={{
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: '-0.03em',
                color: 'var(--text)',
                wordBreak: 'break-word',
              }}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div
          style={{
            padding: '18px 22px 14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <p className="section-label" style={{ marginBottom: 4 }}>
              Recent
            </p>
            <p
              style={{
                fontFamily: 'Instrument Serif, serif',
                fontStyle: 'italic',
                fontSize: 19,
                fontWeight: 400,
              }}
            >
              Latest invoices
            </p>
          </div>

          <button
            className="btn btn-ghost"
            onClick={() => navigate('/invoices')}
            style={{ display: 'flex', alignItems: 'center', gap: 5 }}
          >
            View all <ArrowUpRight size={12} />
          </button>
        </div>

        <div style={{ borderTop: '1px solid var(--border)' }}>
          {recent.length === 0 ? (
            <div style={{ padding: '40px 22px', textAlign: 'center', color: 'var(--muted)' }}>
              <FileText size={28} style={{ marginBottom: 10, opacity: 0.4 }} />
              <p style={{ fontSize: 14 }}>No invoices yet</p>
              <p style={{ fontSize: 12, marginTop: 4 }}>Create your first invoice to get started</p>
            </div>
          ) : (
            recent.map((inv, i) => (
              <div
                key={inv.id}
                onClick={() => navigate(`/invoices/${inv.id}`)}
                className="dashboard-invoice-row"
                style={{
                  padding: '13px 22px',
                  borderBottom: i < recent.length - 1 ? '1px solid var(--border)' : 'none',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => {
                  if (window.innerWidth > 768) {
                    e.currentTarget.style.background = 'var(--bg)'
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                <p
                  style={{
                    fontFamily: 'Geist Mono, monospace',
                    fontSize: 11,
                    color: 'var(--muted)',
                  }}
                >
                  #{inv.number}
                </p>

                <p style={{ fontWeight: 500, fontSize: 13 }}>
                  {inv.clients?.name || '—'}
                </p>

                <span
                  className={`tag ${STATUS_STYLES[inv.status]}`}
                  style={{ justifySelf: 'start', width: 'fit-content' }}
                >
                  {inv.status}
                </span>

                <p
                  style={{
                    fontWeight: 600,
                    fontSize: 13,
                    letterSpacing: '-0.02em',
                    textAlign: 'right',
                  }}
                >
                  £{withTax(inv).toFixed(2)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}