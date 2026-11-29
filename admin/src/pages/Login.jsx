import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async e => {
    e.preventDefault()
    e.stopPropagation()

    setErrorMsg('')
    setLoading(true)

    console.log('[Login] Form submitted:', form.email)

    try {
      const user = await login(form.email, form.password)
      console.log('[Login] Success, user:', user)
      toast.success('Welcome back!')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      console.error('[Login] Error full object:', err)
      console.error('[Login] err.response:', err.response)
      console.error('[Login] err.message:', err.message)
      console.error('[Login] err.code:', err.code)

      let msg = 'Login failed'

      if (!err.response) {
        // Network error - backend not reachable
        msg = `Cannot reach backend. Is it running on port 5000? (${err.message})`
      } else if (err.response.status === 401) {
        msg = 'Wrong email or password'
      } else if (err.response.status === 400) {
        msg = err.response.data?.message || 'Email and password are required'
      } else if (err.response.status === 500) {
        msg = 'Server error — check your backend terminal for details'
      } else {
        msg = err.response.data?.message || `Error ${err.response.status}`
      }

      setErrorMsg(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-base)', padding:'1rem' }}>
      <div style={{ width:'100%', maxWidth:'420px' }}>
        <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:'2rem', color:'var(--pink)', marginBottom:'0.25rem' }}>✦ The Shopping Fairy</div>
          <div style={{ fontSize:'0.8rem', color:'var(--text-muted)', letterSpacing:'0.15em', textTransform:'uppercase' }}>Admin Panel</div>
        </div>

        <div className="card" style={{ padding:'2rem' }}>
          <h2 style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', marginBottom:'1.5rem', fontWeight:600 }}>Sign In</h2>

          {/* Inline error display — visible even without toast */}
          {errorMsg && (
            <div style={{ background:'#fc818118', border:'1px solid #fc8181', borderRadius:'var(--radius-sm)', padding:'0.75rem 1rem', marginBottom:'1rem', display:'flex', alignItems:'flex-start', gap:'0.5rem', fontSize:'0.825rem', color:'#fc8181' }}>
              <AlertCircle size={15} style={{ flexShrink:0, marginTop:'1px' }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={submit} noValidate>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position:'relative' }}>
                <Mail size={15} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)', pointerEvents:'none' }} />
                <input
                  className="form-input"
                  style={{ paddingLeft:'2.25rem' }}
                  type="email"
                  placeholder="admin@theshoppingfairy.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <Lock size={15} style={{ position:'absolute', left:'0.75rem', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)', pointerEvents:'none' }} />
                <input
                  className="form-input"
                  style={{ paddingLeft:'2.25rem', paddingRight:'2.5rem' }}
                  type={show ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow(s => !s)}
                  style={{ position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer' }}
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width:'100%', justifyContent:'center', padding:'0.75rem', marginTop:'0.5rem', fontSize:'0.9rem' }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Debug helper — remove in production */}
          <div style={{ marginTop:'1.5rem', padding:'0.75rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-sm)', fontSize:'0.72rem', color:'var(--text-muted)' }}>
            <strong style={{ color:'var(--text-secondary)' }}>Debug info</strong><br />
            API target: <code>http://localhost:5000/api</code><br />
            Open browser DevTools → Network tab, then click Sign In to see the raw request.
          </div>
        </div>

        <p style={{ textAlign:'center', fontSize:'0.75rem', color:'var(--text-muted)', marginTop:'1.5rem' }}>
          The Shopping Fairy © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  )
}
