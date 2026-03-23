import React from 'react'

import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Invoices from './pages/Invoices'
import InvoiceDetail from './pages/InvoiceDetail'
import Clients from './pages/Clients'

// Wrap any page that needs auth
function Protected({ children }) {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (session === undefined) return <p style={{ padding: 40, color: '#888' }}>Loading…</p>
  if (!session) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={
          <Protected>
            <Layout><Dashboard /></Layout>
          </Protected>
        } />

        <Route path="/invoices" element={
          <Protected>
            <Layout><Invoices /></Layout>
          </Protected>
        } />

        <Route path="/invoices/:id" element={
          <Protected>
            <Layout><InvoiceDetail /></Layout>
          </Protected>
        } />

        <Route path="/clients" element={
          <Protected>
            <Layout><Clients /></Layout>
          </Protected>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
