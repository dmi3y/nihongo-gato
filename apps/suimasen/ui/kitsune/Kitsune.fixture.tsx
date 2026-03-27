import React from 'react';

import { Kitsune } from './Kitsune';

const boardStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '1rem',
  padding: '1rem',
  background: '#f3f4f6',
  minHeight: '100vh',
};

const cardStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '0.75rem',
  padding: '1rem',
  borderRadius: '0.75rem',
  border: '1px solid #d1d5db',
  background: '#ffffff',
};

const labelStyle: React.CSSProperties = {
  margin: 0,
  fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif',
  fontSize: '0.875rem',
  color: '#374151',
};

function Scene({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section style={cardStyle}>
      {children}
      <p style={labelStyle}>{title}</p>
    </section>
  );
}

export default {
  'Kitsune states': (
    <main style={boardStyle}>
      <Scene title="Default (loop)">
        <Kitsune state="default" size={160} />
      </Scene>
      <Scene title="Nod (loop)">
        <Kitsune state="nod" size={160} />
      </Scene>
      <Scene title="Success (loop)">
        <Kitsune state="success" size={160} />
      </Scene>
      <Scene title="Fail (loop)">
        <Kitsune state="fail" size={160} />
      </Scene>
      <Scene title="Success (one-shot)">
        <Kitsune state="success" size={160} loop={false} />
      </Scene>
    </main>
  ),
};