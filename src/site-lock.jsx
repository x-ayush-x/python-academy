import React, { useRef, useState } from 'react'
import { ArrowRight, Code2, Eye, EyeOff, LockKeyhole, Terminal } from 'lucide-react'
import './site-lock.css'

// This shared password is a browser-side screen lock on the public site.
const password = 'ayush'
const sessionKey = 'python-academy-unlocked-v1'

function readSession() {
  try {
    return sessionStorage.getItem(sessionKey) === 'yes'
  } catch {
    return false
  }
}

export function SiteLock({ renderAcademy }) {
  const [unlocked, setUnlocked] = useState(readSession)

  function setAccess(allow) {
    try {
      if (allow) sessionStorage.setItem(sessionKey, 'yes')
      else sessionStorage.removeItem(sessionKey)
    } catch {
      // The screen still works when the browser disables storage.
    }
    setUnlocked(allow)
    window.scrollTo(0, 0)
  }

  if (unlocked) return renderAcademy(() => setAccess(false))
  return <PasswordScreen onUnlock={() => setAccess(true)} />
}

function PasswordScreen({ onUnlock }) {
  const [value, setValue] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const input = useRef(null)

  function submit(event) {
    event.preventDefault()
    if (value === password) {
      onUnlock()
      return
    }
    setError(value ? 'That password didn’t match. Try again.' : 'Enter the site password to continue.')
    input.current?.focus()
    input.current?.select()
  }

  return <main className="site-lock">
    <header className="site-lock-brand">
      <span className="brandmark"><Code2 size={21} aria-hidden="true" /></span>
      <span>Python Academy<small>Bennett University</small></span>
    </header>

    <div className="site-lock-layout">
      <section className="site-lock-intro" aria-labelledby="lock-heading">
        <p className="eyebrow"><span className="status-mark" /> B.Tech CSE · Semester 1</p>
        <h1 id="lock-heading">Your Python<br /><em>study space.</em></h1>
        <div className="site-lock-art" aria-hidden="true">
          <div className="site-lock-orbit" />
          <div className="site-lock-terminal">
            <div><Terminal size={15} /> <span>hello.py</span></div>
            <code><span className="tok-keyword">print</span>(<span className="tok-string">"Hello, Python!"</span>)</code>
            <p>Hello, Python!<span className="site-lock-cursor" /></p>
          </div>
        </div>
      </section>

      <section className="site-lock-card" aria-labelledby="unlock-heading">
        <span className="site-lock-icon"><LockKeyhole size={22} aria-hidden="true" /></span>
        <h2 id="unlock-heading">Unlock the academy</h2>
        <p id="unlock-hint">Enter the shared password to open your lessons and practice sheets.</p>

        <form onSubmit={submit} noValidate>
          <label htmlFor="site-password">Site password</label>
          <div className="site-lock-input">
            <input ref={input} id="site-password" name="password" type={visible ? 'text' : 'password'} value={value}
              onChange={event => { setValue(event.target.value); setError('') }} autoComplete="current-password"
              autoCapitalize="off" spellCheck={false} aria-invalid={Boolean(error)}
              aria-describedby={error ? 'unlock-hint unlock-error' : 'unlock-hint'} required />
            <button className="icon-button" type="button" aria-label={visible ? 'Hide password' : 'Show password'}
              onClick={() => setVisible(show => !show)}>
              {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
          {error && <p className="site-lock-error" id="unlock-error" role="alert">{error}</p>}
          <button className="button primary site-lock-submit" type="submit">
            Unlock site <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
      </section>
    </div>
  </main>
}
