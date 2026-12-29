import { Skeleton } from '../ui/Skeleton.jsx';
import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, LogOut, X, ClipboardList, ListChecks } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Sidebar({ metrics, selectedStatus, onStatus, resetFilters, loading }) {
  const drawer = useRef(null);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <header className="topbar">
        <button className="menu-toggle" aria-label="Open sidebar" onClick={() => drawer.current.showModal()}><Menu /></button>
        <Link className="brand" to="/dashboard"><span className="brand-mark small"><ListChecks size={21} /></span>TaskFlow</Link>
      </header>
      {['desktop', 'mobile'].map(mode => {
        const Container = mode === 'mobile' ? 'dialog' : 'aside';
        return (
          <Container key={mode} className={'sidebar ' + mode} aria-label="Workspace"
            ref={mode === 'mobile' ? drawer : undefined}>
            <div className="sidebar-body">
              <div className="brand"><span className="brand-mark small"><ListChecks size={21} /></span>TaskFlow
                {mode === 'mobile' && <button className="menu-toggle" aria-label="Close sidebar" onClick={() => drawer.current.close()}><X /></button>}
              </div>
              <p className="eyebrow">Workspace</p>
              <button className="nav-item" onClick={() => {
                resetFilters();
                drawer.current.close();
              }}><ClipboardList size={18} />My tasks</button>
              <p className="eyebrow">Status</p>
              {metrics.map(([label, status, Icon, value]) => (
                <button key={status} className="nav-item" aria-pressed={selectedStatus === status}
                  onClick={() => { onStatus(status); drawer.current.close(); }}>
                  <Icon size={17} />{label}<small>{loading ? <Skeleton /> : value ?? '—'}</small>
                </button>
              ))}
              <div className="profile">
                <span className="initial">{user?.name?.slice(0, 1).toUpperCase()}</span>
                <div><strong>{user?.name}</strong><small>{user?.email}</small></div>
              </div>
              <button className="nav-item" onClick={async () => { await signOut(); navigate('/login', { replace: true }); }}><LogOut size={17} />Log out</button>
            </div>
          </Container>
        );
      })}
    </>
  );
}
