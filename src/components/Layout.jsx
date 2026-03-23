import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, FileText, LogOut, Plus } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Layout({ children }) {
  const navigate = useNavigate()

  const signOut = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 200, background: '#fff',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        padding: '20px 10px',
        position: 'fixed', top: 0, left: 0, bottom: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: '4px 12px 24px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 24, height: 24, background: '#1A1A18', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>$</span>
          </div>
          <span style={{ fontFamily: 'Instrument Serif, serif', fontStyle: 'italic', fontSize: 17, letterSpacing: '-0.01em' }}>Invoicer</span>
        </div>

        {/* New invoice button */}
        <div style={{ padding: '0 4px', marginBottom: 16 }}>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigate('/invoices/new')}>
            <Plus size={14} /> New invoice
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={14} strokeWidth={1.8} /> Dashboard
          </NavLink>
          <NavLink to="/invoices" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <FileText size={14} strokeWidth={1.8} /> Invoices
          </NavLink>
          <NavLink to="/clients" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Users size={14} strokeWidth={1.8} /> Clients
          </NavLink>
        </nav>

        {/* Sign out */}
        <button onClick={signOut} className="nav-link" style={{ border: 'none', background: 'none', width: '100%', textAlign: 'left' }}>
          <LogOut size={14} strokeWidth={1.8} /> Sign out
        </button>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: 200, flex: 1, padding: '36px 40px', maxWidth: 960, width: '100%' }}>
        {children}
      </main>
    </div>
  )
}
