/**
 * Analytics.jsx — Shell-side page wrapper for the Analytics micro-frontend.
 *
 * Responsibilities:
 *  1. Lazy-load the remote component via Module Federation dynamic import
 *  2. Inject shell-owned context (token, user, apiBase) as props
 *  3. Emit EventBus events so the remote can react to shell-side changes
 *  4. Wrap the remote in an ErrorBoundary — if the remote's server is down,
 *     the shell degrades gracefully instead of crashing
 *
 * URL strategy:
 *  - remoteEntry.js  →  fetched via /remote/* proxy on the shell's own port
 *                       (works on localhost AND cloud domains like .replit.dev)
 *  - API calls       →  always relative (/api/...) so the shell's Vite proxy
 *                       forwards them to Express on port 3001
 */
import React, { Suspense, lazy, useEffect, Component } from 'react';
import { useAuth } from '../context/AuthContext';

// ── Dynamic import — resolved at runtime via the /remote proxy ────────────────
const RemoteAnalyticsDashboard = lazy(() =>
  import('analyticsApp/AnalyticsDashboard').catch((err) => {
    console.error('[Shell] Failed to load Analytics remote:', err);
    return { default: RemoteUnavailable };
  })
);

// ── Shown when the remote cannot be fetched ───────────────────────────────────
function RemoteUnavailable() {
  return (
    <div style={{
      background: 'rgba(239,68,68,.06)',
      border: '1px solid rgba(239,68,68,.2)',
      borderRadius: 12,
      padding: '3rem 2rem',
      textAlign: 'center',
      color: '#fca5a5',
      marginTop: '2rem',
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '.75rem' }}>⚠️</div>
      <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '.5rem' }}>
        Analytics service unavailable
      </div>
      <div style={{ fontSize: '.9rem', opacity: .8, maxWidth: 420, margin: '0 auto' }}>
        The Analytics micro-frontend could not be loaded. It may be deploying
        or temporarily offline. The rest of the application is unaffected.
      </div>
    </div>
  );
}

// ── Error boundary — catches runtime errors inside the remote ─────────────────
class RemoteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return <RemoteUnavailable />;
    return this.props.children;
  }
}

// ── Shimmer skeleton shown while the remote JS chunk is being fetched ─────────
function AnalyticsSkeleton() {
  const shimmer = {
    background: 'linear-gradient(90deg,#1e293b 25%,#273549 50%,#1e293b 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.4s infinite',
    borderRadius: 10,
  };
  return (
    <div style={{ padding: '2rem 0' }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      {/* Header skeleton */}
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'1.75rem', alignItems:'center' }}>
        <div>
          <div style={{ ...shimmer, width:180, height:28, marginBottom:10 }} />
          <div style={{ ...shimmer, width:320, height:16 }} />
        </div>
        <div style={{ ...shimmer, width:140, height:34, borderRadius:999 }} />
      </div>
      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1rem', marginBottom:'1.5rem' }}>
        {[1,2,3,4].map(i => <div key={i} style={{ ...shimmer, height:110 }} />)}
      </div>
      {/* Distribution bar card */}
      <div style={{ ...shimmer, height:120, marginBottom:'1.25rem' }} />
      {/* Table card */}
      <div style={{ ...shimmer, height:250 }} />
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const { user } = useAuth();
  const token    = localStorage.getItem('token') || '';

  /**
   * apiBase strategy:
   *  - Always use '' (empty) so the remote calls /api/... relative to the
   *    current browser origin.
   *  - The shell's Vite dev server proxies /api → http://localhost:3001.
   *  - This works identically on localhost and on any cloud domain.
   */
  const apiBase = '';

  // Notify the remote to refresh data when this page mounts
  useEffect(() => {
    import('analyticsApp/EventBus')
      .then(({ default: eventBus }) => {
        eventBus.emit('analytics:refresh', {});
      })
      .catch(() => { /* remote unavailable — graceful no-op */ });
  }, []);

  return (
    <div className="page-wrap">
      <RemoteErrorBoundary>
        <Suspense fallback={<AnalyticsSkeleton />}>
          <RemoteAnalyticsDashboard
            token={token}
            user={user}
            apiBase={apiBase}
          />
        </Suspense>
      </RemoteErrorBoundary>
    </div>
  );
}
