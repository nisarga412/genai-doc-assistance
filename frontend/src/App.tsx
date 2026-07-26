/**
 * src/App.tsx
 *
 * Root application component.
 * In a larger app this would contain the router (React Router).
 * For this single-page app, it just renders the Dashboard.
 */

import React from 'react';
import { Dashboard } from '@/pages/Dashboard';

const App: React.FC = () => {
  return <Dashboard />;
};

export default App;
