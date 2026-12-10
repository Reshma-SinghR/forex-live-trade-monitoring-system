const fs = require('fs');

let content = fs.readFileSync('index.tsx', 'utf8');
content = `
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { usePushNotifications } from './src/usePushNotifications';
import { triggerHaptic } from './src/haptics';

class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("GlobalErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, color: 'red', backgroundColor: 'black', height: '100vh', width: '100vw' }}>
          <h1>Something went wrong.</h1>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error && this.state.error.toString()}</pre>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error && this.state.error.stack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => {
    const target = e.target;
    const isInteractive = target.closest('button, a, input, select, [role="button"], .interactive, [tabindex]');
    if (isInteractive) {
      triggerHaptic(10);
    }
  });
}

function AppWrapper() {
  try {
    usePushNotifications();
  } catch(e) {
    console.error("Push Notifications failed", e);
  }
  return <App />;
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <AppWrapper />
    </GlobalErrorBoundary>
  </React.StrictMode>
);
`;
fs.writeFileSync('index.tsx', content);
