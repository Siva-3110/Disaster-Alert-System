import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AlertTriangle, Home, Map as MapIcon, History as HistoryIcon } from 'lucide-react';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import MapPage from './pages/MapPage';
import HistoryPage from './pages/HistoryPage';

function App() {
  return (
    <Router>
      <div className="container">
        <nav className="navbar glass-panel">
          <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.25rem' }}>
            <AlertTriangle color="#ef4444" />
            <span>Disaster<span className="text-gradient">Alert</span></span>
          </div>
          <div className="nav-links">
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Home size={18} /> Home</Link>
            <Link to="/history" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><HistoryIcon size={18} /> History</Link>
          </div>
        </nav>

        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
