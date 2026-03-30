import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Plus, Trash2, ArrowLeft, Download } from 'lucide-react'
import { pdf } from '@react-pdf/renderer'
import InvoicePDF from '../components/InvoicePDF'

const STATUS_STYLES = {
  draft: 'status-draft',
  sent: 'status-sent',
  paid: 'status-paid',
  overdue: 'status-overdue',
}

const STATUSES = ['draft', 'sent', 'paid', 'overdue']

const emptyItem = () => ({
  id: Date.now() + Math.random(),
  description: '',
  quantity: 1,
  unit_price: 0,
})

export default function InvoiceDetail() {
  const { id } = useParams()
  const isNew = id === 'new'
  const navigate = useNavigate()

  const [clients, setClients] = useState([])
  const [form, setForm] = useState({
    client_id: '',
    number: '',
    status: 'draft',
    issue_date: new Date().toISOString().slice(0, 10),
    due_date: '',
    notes: '',
    tax_rate: 0,
  })
  const [items, setItems] = useState([emptyItem()])
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      const { data: cls } = await supabase.from('clients').select('*').order('name')
      setClients(cls || [])

      if (!isNew) {
        const { data: inv } = await supabase
          .from('invoices')
          .select('*, invoice_items(*)')
          .eq('id', id)
          .single()

        if (inv) {
          setForm({
            client_id: inv.client_id || '',
            number: inv.number || '',
            status: inv.status || 'draft',
            issue_date: inv.issue_date || new Date().toISOString().slice(0, 10),
            due_date: inv.due_date || '',
            notes: inv.notes || '',
            tax_rate: inv.tax_rate || 0,
          })

          setItems(inv.invoice_items?.length > 0 ? inv.invoice_items : [emptyItem()])
        }

        setLoading(false)
      }
    }

    load()
  }, [id, isNew])

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const setItem = (idx, key, value) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [key]: value } : item))
    )
  }

  const addItem = () => setItems((prev) => [...prev, emptyItem()])

  const removeItem = (idx) => {
    setItems((prev) => {
      if (prev.length === 1) return prev
      return prev.filter((_, i) => i !== idx)
    })
  }

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.unit_price || 0),
    0
  )
  const taxAmt = subtotal * (Number(form.tax_rate || 0) / 100)
  const grandTotal = subtotal + taxAmt

  const save = async () => {
    if (!form.number.trim()) {
      setError('Invoice number is required')
      return
    }

    setSaving(true)
    setError('')

    const {
      data: { user },
    } = await supabase.auth.getUser()

    const invoiceData = {
      user_id: user.id,
      client_id: form.client_id || null,
      number: form.number,
      status: form.status,
      issue_date: form.issue_date,
      due_date: form.due_date || null,
      notes: form.notes,
      tax_rate: Number(form.tax_rate),
    }

    let invoiceId = id

    if (isNew) {
      const { data, error: err } = await supabase
        .from('invoices')
        .insert(invoiceData)
        .select()
        .single()

      if (err) {
        setError(err.message)
        setSaving(false)
        return
      }

      invoiceId = data.id
    } else {
      const { error: err } = await supabase.from('invoices').update(invoiceData).eq('id', id)

      if (err) {
        setError(err.message)
        setSaving(false)
        return
      }

      await supabase.from('invoice_items').delete().eq('invoice_id', id)
    }

    const lineItems = items
      .filter((item) => item.description.trim())
      .map((item) => ({
        invoice_id: invoiceId,
        description: item.description,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
      }))

    if (lineItems.length > 0) {
      await supabase.from('invoice_items').insert(lineItems)
    }

    setSaving(false)
    navigate(`/invoices/${invoiceId}`)
  }

  const downloadPDF = async () => {
    const client = clients.find((c) => c.id === form.client_id)

    const blob = await pdf(
      <InvoicePDF
        form={form}
        items={items}
        subtotal={subtotal}
        taxAmt={taxAmt}
        grandTotal={grandTotal}
        client={client}
      />
    ).toBlob()

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `invoice-${form.number || 'draft'}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  }

  const deleteInvoice = async () => {
    if (!confirm('Delete this invoice?')) return
    await supabase.from('invoices').delete().eq('id', id)
    navigate('/invoices')
  }

  if (loading) return <p style={{ color: 'var(--muted)' }}>Loading…</p>

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="page-header" style={{ alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <button
            className="btn btn-ghost"
            style={{ padding: '7px 10px' }}
            onClick={() => navigate('/invoices')}
          >
            <ArrowLeft size={14} />
          </button>

          <div>
            <p className="section-label" style={{ marginBottom: 4 }}>
              {isNew ? 'Create' : `Invoice #${form.number}`}
            </p>
            <h1
              style={{
                fontFamily: 'Instrument Serif, serif',
                fontStyle: 'italic',
                fontSize: 26,
                fontWeight: 400,
              }}
            >
              {isNew ? 'New invoice' : form.number}
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {!isNew && (
            <>
              <span
                className={`tag ${STATUS_STYLES[form.status]}`}
                style={{ padding: '5px 10px', fontSize: 11 }}
              >
                {form.status}
              </span>

              <button className="btn btn-ghost" onClick={downloadPDF}>
                <Download size={13} /> PDF
              </button>

              <button className="btn btn-danger" onClick={deleteInvoice}>
                <Trash2 size={13} /> Delete
              </button>
            </>
          )}

          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? 'Saving…' : isNew ? 'Create invoice' : 'Save changes'}
          </button>
        </div>
      </div>

      {error && (
        <p
          style={{
            fontSize: 13,
            color: '#DC2626',
            background: '#FEF2F2',
            padding: '10px 14px',
            borderRadius: 9,
          }}
        >
          {error}
        </p>
      )}

      <div className="two-col-layout">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: 22 }}>
            <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 16 }}>Invoice details</p>

            <div className="form-grid-2">
              <div>
                <label>Invoice number *</label>
                <input
                  placeholder="INV-001"
                  value={form.number}
                  onChange={(e) => setField('number', e.target.value)}
                />
              </div>

              <div>
                <label>Status</label>
                <select value={form.status} onChange={(e) => setField('status', e.target.value)}>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>Issue date</label>
                <input
                  type="date"
                  value={form.issue_date}
                  onChange={(e) => setField('issue_date', e.target.value)}
                />
              </div>

              <div>
                <label>Due date</label>
                <input
                  type="date"
                  value={form.due_date}
                  onChange={(e) => setField('due_date', e.target.value)}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label>Client</label>
                <select
                  value={form.client_id}
                  onChange={(e) => setField('client_id', e.target.value)}
                >
                  <option value="">— No client —</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 16 }}>Line items</p>

            <div className="line-item-header" style={{ marginBottom: 8 }}>
              {['Description', 'Qty', 'Unit price', ''].map((heading) => (
                <p
                  key={heading}
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: 'var(--muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  {heading}
                </p>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {items.map((item, idx) => (
                <div key={item.id} className="line-item-row">
                  <input
                    placeholder="Design work"
                    value={item.description}
                    onChange={(e) => setItem(idx, 'description', e.target.value)}
                  />

                  <input
                    type="number"
                    min="0"
                    value={item.quantity}
                    onChange={(e) => setItem(idx, 'quantity', e.target.value)}
                  />

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={item.unit_price}
                    onChange={(e) => setItem(idx, 'unit_price', e.target.value)}
                  />

                  <button
                    onClick={() => removeItem(idx)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--muted)',
                      padding: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      justifySelf: 'end',
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>

            <button className="btn btn-ghost" style={{ marginTop: 12, fontSize: 12 }} onClick={addItem}>
              <Plus size={13} /> Add line item
            </button>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <label style={{ marginBottom: 8 }}>Notes</label>
            <textarea
              placeholder="Payment terms, bank details, thank you message…"
              rows={4}
              value={form.notes}
              onChange={(e) => setField('notes', e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: 22 }}>
            <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 18 }}>Summary</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--muted)' }}>Subtotal</span>
                <span style={{ fontWeight: 500 }}>£{subtotal.toFixed(2)}</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 13,
                  gap: 12,
                }}
              >
                <span style={{ color: 'var(--muted)' }}>Tax (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.tax_rate}
                  onChange={(e) => setField('tax_rate', e.target.value)}
                  style={{ width: 70, textAlign: 'right', padding: '5px 8px', fontSize: 12 }}
                />
              </div>

              {Number(form.tax_rate) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--muted)' }}>Tax amount</span>
                  <span style={{ fontWeight: 500 }}>£{taxAmt.toFixed(2)}</span>
                </div>
              )}

              <hr className="divider" />

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}>
                <span style={{ fontWeight: 600 }}>Total</span>
                <span style={{ fontWeight: 700, letterSpacing: '-0.02em', fontSize: 18 }}>
                  £{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {!isNew && (
            <div className="card" style={{ padding: 22 }}>
              <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 14 }}>Actions</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  className="btn btn-ghost"
                  style={{ justifyContent: 'center', width: '100%' }}
                  onClick={downloadPDF}
                >
                  <Download size={13} /> Download PDF
                </button>

                {form.status === 'draft' && (
                  <button
                    className="btn btn-primary"
                    style={{ justifyContent: 'center', width: '100%' }}
                    onClick={() => {
                      setField('status', 'sent')
                      setTimeout(save, 100)
                    }}
                  >
                    Mark as sent
                  </button>
                )}

                {form.status === 'sent' && (
                  <button
                    className="btn btn-primary"
                    style={{
                      justifyContent: 'center',
                      width: '100%',
                      background: '#16A34A',
                    }}
                    onClick={() => {
                      setField('status', 'paid')
                      setTimeout(save, 100)
                    }}
                  >
                    Mark as paid ✓
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}