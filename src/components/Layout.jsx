import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  FileText,
  LogOut,
  Plus,
  Menu,
  X,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Layout({ children }) {
  const navigate = useNavigate()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const signOut = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const goTo = (path) => {
    navigate(path)
    setMobileNavOpen(false)
  }

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileNavOpen(false)
    }

    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div className="app-shell">
      {/* Mobile top bar */}
      <header className="mobile-topbar">
        <button
          className="icon-btn"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <div className="mobile-brand">
          <div className="mobile-brand-logo">$</div>
          <span>Invoicer</span>
        </div>

        <button
          className="btn btn-primary mobile-new-btn"
          onClick={() => navigate('/invoices/new')}
        >
          <Plus size={14} />
        </button>
      </header>

      {/* Overlay */}
      {mobileNavOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-inner">
          <div
            style={{
              padding: '4px 12px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                background: '#1A1A18',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>$</span>
            </div>

            <span
              style={{
                fontFamily: 'Instrument Serif, serif',
                fontStyle: 'italic',
                fontSize: 17,
                letterSpacing: '-0.01em',
              }}
            >
              Invoicer
            </span>

            <button
              className="icon-btn sidebar-close"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close menu"
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ padding: '0 4px', marginBottom: 16 }}>
            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => goTo('/invoices/new')}
            >
              <Plus size={14} /> New invoice
            </button>
          </div>

          <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileNavOpen(false)}
            >
              <LayoutDashboard size={14} strokeWidth={1.8} /> Dashboard
            </NavLink>

            <NavLink
              to="/invoices"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileNavOpen(false)}
            >
              <FileText size={14} strokeWidth={1.8} /> Invoices
            </NavLink>

            <NavLink
              to="/clients"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileNavOpen(false)}
            >
              <Users size={14} strokeWidth={1.8} /> Clients
            </NavLink>
          </nav>

          <button
            onClick={signOut}
            className="nav-link"
            style={{ border: 'none', background: 'none', width: '100%', textAlign: 'left' }}
          >
            <LogOut size={14} strokeWidth={1.8} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        {children}
      </main>
    </div>
  )
}