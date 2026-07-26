/**
 * src/main.tsx
 *
 * Application entry point. React mounts the app to the #root div in index.html.
 * StrictMode enables additional React warnings during development.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
