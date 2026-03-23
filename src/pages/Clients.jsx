import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Plus, X, Edit2, Users } from 'lucide-react'

const empty = { name: '', email: '', address: '' }

export default function Clients() {
  const [clients, setClients]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(null) // null | 'new' | client obj
  const [form, setForm]         = useState(empty)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  const load = async () => {
    const { data } = await supabase.from('clients').select('*').order('name')
    setClients(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openNew  = () => { setForm(empty); setError(''); setModal('new') }
  const openEdit = (c) => { setForm({ name: c.name, email: c.email || '', address: c.address || '' }); setError(''); setModal(c) }

  const save = async () => {
    if (!form.name.trim()) return setError('Name is required')
    setSaving(true)
    setError('')

    if (modal === 'new') {
      const { data: { user } } = await supabase.auth.getUser()
      const { error } = await supabase.from('clients').insert({ ...form, user_id: user.id })
      if (error) setError(error.message)
    } else {
      const { error } = await supabase.from('clients').update(form).eq('id', modal.id)
      if (error) setError(error.message)
    }

    setSaving(false)
    if (!error) { setModal(null); load() }
  }

  const remove = async (id) => {
    if (!confirm('Delete this client? Their invoices will not be deleted.')) return
    await supabase.from('clients').delete().eq('id', id)
    load()
  }

  if (loading) return <p style={{ color: 'var(--muted)' }}>Loading…</p>

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div className="card" style={{ width: '100%', maxWidth: 420, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'Instrument Serif, serif', fontStyle: 'italic', fontSize: 20, fontWeight: 400 }}>
                {modal === 'new' ? 'New client' : 'Edit client'}
              </h2>
              <button className="btn btn-ghost" style={{ padding: '6px 8px' }} onClick={() => setModal(null)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div><label>Name *</label><input placeholder="Acme Ltd" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div><label>Email</label><input type="email" placeholder="hello@acme.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
              <div><label>Address</label><textarea placeholder="123 Main St, London, UK" rows={3} value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} style={{ resize: 'vertical' }} /></div>
              {error && <p style={{ fontSize: 12, color: '#DC2626' }}>{error}</p>}
              <button className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={save} disabled={saving}>
                {saving ? 'Saving…' : modal === 'new' ? 'Add client' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <p className="section-label" style={{ marginBottom: 4 }}>Contacts</p>
          <h1 style={{ fontFamily: 'Instrument Serif, serif', fontStyle: 'italic', fontSize: 30, fontWeight: 400, letterSpacing: '-0.01em' }}>Clients</h1>
        </div>
        <button className="btn btn-primary" onClick={openNew}><Plus size={14} /> Add client</button>
      </div>

      {clients.length === 0 ? (
        <div className="card" style={{ padding: '60px 24px', textAlign: 'center', color: 'var(--muted)' }}>
          <Users size={32} style={{ marginBottom: 12, opacity: 0.3 }} />
          <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>No clients yet</p>
          <p style={{ fontSize: 13 }}>Add your first client to start creating invoices</p>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {clients.map((c, i) => (
            <div key={c.id} style={{
              display: 'grid', gridTemplateColumns: '1fr 200px auto',
              alignItems: 'center', gap: 16,
              padding: '14px 22px',
              borderBottom: i < clients.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <div>
                <p style={{ fontWeight: 500, fontSize: 13, marginBottom: 2 }}>{c.name}</p>
                {c.email && <p style={{ fontSize: 12, color: 'var(--muted)' }}>{c.email}</p>}
              </div>
              <p style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'pre-line' }}>{c.address || '—'}</p>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-ghost" style={{ padding: '6px 10px' }} onClick={() => openEdit(c)}><Edit2 size={12} /></button>
                <button className="btn btn-ghost" style={{ padding: '6px 10px' }} onClick={() => remove(c.id)}><X size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
