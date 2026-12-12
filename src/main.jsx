import React from 'react'
import ReactDOM from 'react-dom/client'
import '@/index.css'

async function start() {
  // Load the public Supabase connection settings before any app module that
  // creates the Supabase client is imported.
  try {
    const response = await fetch('/supabase-config.json', { cache: 'no-store' });
    if (response.ok) {
      window.__SUPABASE_CONFIG__ = await response.json();
    }
  } catch {
    // Build-time env vars may provide the configuration instead.
  }

  const { default: App } = await import('@/App.jsx');

  ReactDOM.createRoot(document.getElementById('root')).render(<App />)
}

start();