import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import './styles.css';

function AuthPage({ mode }) {
  const register = mode === 'register';
  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="brand-mark">TF</div>
        <p className="eyebrow">TASKFLOW</p>
        <h1 id="auth-title">{register ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">{register ? 'Start organizing your work today.' : 'Sign in to manage your tasks.'}</p>
        <div className="form-placeholder" aria-label="Authentication form coming next">
          <span>Authentication form</span>
          <small>T07 will connect this screen to the API.</small>
        </div>
        <p className="switch-link">
          {register ? 'Already have an account? ' : 'New to TaskFlow? '}
          <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </section>
    </main>
  );
}

function Dashboard() {
  return (
    <main className="app-shell">
      <header className="topbar"><Link className="brand" to="/dashboard"><span className="brand-mark small">TF</span>TaskFlow</Link><button className="avatar" aria-label="Open user menu">TU</button></header>
      <section className="content"><div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>My tasks</h1><p className="muted">Stay focused on what matters next.</p></div><button className="button primary">+ Add task</button></div>
        <div className="summary-grid">{['Total tasks', 'Pending', 'In progress', 'Completed'].map((label) => <article className="summary-card" key={label}><p>{label}</p><strong>—</strong></article>)}</div>
        <section className="panel empty-panel"><h2>Your tasks will appear here</h2><p className="muted">Create your first task to get started.</p><button className="button primary">Create task</button></section>
      </section>
    </main>
  );
}

function App() {
  return <Routes><Route path="/" element={<Navigate to="/login" replace />} /><Route path="/login" element={<AuthPage mode="login" />} /><Route path="/register" element={<AuthPage mode="register" />} /><Route path="/dashboard" element={<Dashboard />} /><Route path="*" element={<Navigate to="/login" replace />} /></Routes>;
}

createRoot(document.getElementById('root')).render(<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>);
