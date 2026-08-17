import React from 'react';

function getInitials(name = '') {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
}

// Deterministic colour from name
const COLOURS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444'];
function colourFor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLOURS[Math.abs(hash) % COLOURS.length];
}

export default function Avatar({ user, size = 'md' }) {
  const cls = size === 'lg' ? 'avatar avatar-lg' : size === 'xl' ? 'avatar avatar-xl' : 'avatar';

  if (user?.avatar_url) {
    return (
      <div className={cls}>
        <img src={user.avatar_url} alt={user.name} onError={e => { e.target.style.display='none'; }} />
      </div>
    );
  }

  return (
    <div className={cls} style={{ background: colourFor(user?.name) }}>
      {getInitials(user?.name)}
    </div>
  );
}
