import React, { Suspense, lazy, Component } from 'react';
import { useAuth } from '../context/AuthContext';

const RemoteAuditLog = lazy(() =>
  import('modulesApp/AuditLog').catch(err => {
    console.error('[Shell] Failed to load AuditLog remote:', err);
    return { default: RemoteUnavailable };
  })
);

function RemoteUnavailable() {
  return (
    <div style={{ background:'rgba(239,68,68,.06)', border:'1px solid rgba(239,68,68,.2)', borderRadius:12, padding:'3rem 2rem', textAlign:'center', color:'#fca5a5', marginTop:'2rem' }}>
      <div style={{ fontSize:'2rem', marginBottom:'.75rem' }}>⚠️</div>
      <div style={{ fontWeight:700, fontSize:'1.1rem', marginBottom:'.5rem' }}>Audit Log service unavailable</div>
      <div style={{ fontSize:'.9rem', opacity:.8, maxWidth:420, margin:'0 auto' }}>The module could not be loaded. The rest of the application is unaffected.</div>
    </div>
  );
}

class RemoteErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() { return this.state.hasError ? <RemoteUnavailable /> : this.props.children; }
}

function Skeleton() {
  const s = { background:'linear-gradient(90deg,#1e293b 25%,#273549 50%,#1e293b 75%)', backgroundSize:'200% 100%', animation:'shimmer 1.4s infinite', borderRadius:10 };
  return (
    <div style={{ padding:'2rem 0' }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      <div style={{ ...s, width:180, height:30, marginBottom:12 }} />
      <div style={{ ...s, width:'100%', height:60, marginBottom:12 }} />
      <div style={{ ...s, width:'100%', height:360 }} />
    </div>
  );
}

export default function AuditLogPage() {
  const { user } = useAuth();
  const token = localStorage.getItem('token') || '';
  return (
    <div className="page-wrap">
      <RemoteErrorBoundary>
        <Suspense fallback={<Skeleton />}>
          <RemoteAuditLog token={token} user={user} apiBase="" />
        </Suspense>
      </RemoteErrorBoundary>
    </div>
  );
}
