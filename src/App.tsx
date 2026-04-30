/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import MapDashboard from './components/MapDashboard';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [currentView, setCurrentView] = useState<'map' | 'admin'>('map');

  return (
    <div className="w-full h-full">
      {currentView === 'map' ? (
        <MapDashboard onOpenAdmin={() => setCurrentView('admin')} />
      ) : (
        <AdminDashboard onBack={() => setCurrentView('map')} />
      )}
    </div>
  );
}
