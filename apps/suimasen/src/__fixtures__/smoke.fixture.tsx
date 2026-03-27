import React from 'react';

const panelStyle = {
  fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif',
  padding: '1rem',
  borderRadius: '0.5rem',
  border: '1px solid #d1d5db',
  background: '#ffffff',
  maxWidth: '24rem',
};

function FixturePanel({ children }: React.PropsWithChildren) {
  return <div style={panelStyle}>{children}</div>;
}

export default {
  'Cosmos smoke': (
    <FixturePanel>
      <h2 style={{ margin: 0, fontSize: '1rem' }}>
        React Cosmos is configured
      </h2>
      <p style={{ margin: '0.5rem 0 0', color: '#374151' }}>
        Add fixtures under any app path using <code>__fixtures__</code> or the
        <code>.fixture.tsx</code> suffix.
      </p>
    </FixturePanel>
  ),
};
