import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader, Search, RefreshCw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend, Cell } from 'recharts';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchCity, setSearchCity] = useState('');
  const [activeQuery, setActiveQuery] = useState('');

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
        const url = activeQuery 
           ? `${API_BASE}/api/history?city=${encodeURIComponent(activeQuery)}`
           : `${API_BASE}/api/history`;
           
        const res = await axios.get(url);
        setHistory(res.data);
      } catch (error) {
        console.error("Error fetching history", error);
      }
      setLoading(false);
    };

    fetchHistory();
  }, [activeQuery]);

  const handleSearch = (e) => {
      e.preventDefault();
      setActiveQuery(searchCity.trim());
  };

  const clearSearch = () => {
      setSearchCity('');
      setActiveQuery('');
  };

  // Aggregate Data for Charts
  const chronoHistory = [...history].reverse();
  const lineChartData = chronoHistory.map(item => ({
      time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' }),
      date: new Date(item.timestamp).toLocaleDateString(),
      temperature: item.temperature,
      city: item.city
  }));

  const severityCounts = { LOW: 0, MEDIUM: 0, HIGH: 0 };
  history.forEach(item => {
      if (severityCounts[item.severity] !== undefined) {
          severityCounts[item.severity]++;
      }
  });
  
  const barChartData = [
      { name: 'LOW', count: severityCounts.LOW, color: '#10b981' },
      { name: 'MEDIUM', count: severityCounts.MEDIUM, color: '#eab308' },
      { name: 'HIGH', count: severityCounts.HIGH, color: '#ef4444' }
  ];

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '3rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>{activeQuery ? `Analytics: ${activeQuery}` : 'Global Analytics Hub'}</h2>
          
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', width: '100%', maxWidth: '500px' }}>
             <div style={{ position: 'relative', flex: 1 }}>
                <Search size={20} color="var(--text-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  className="input-control"
                  placeholder="Filter by city name..."
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  style={{ paddingLeft: '3rem', width: '100%' }}
                />
             </div>
             <button type="submit" className="btn" disabled={loading} style={{ padding: '0 1.5rem' }}>Filter</button>
             {activeQuery && (
                 <button type="button" onClick={clearSearch} className="btn" title="Clear Filter" style={{ background: 'var(--panel-bg)', color: 'var(--text-primary)', border: '1px solid rgba(0,0,0,0.1)' }}>
                     <RefreshCw size={18} />
                 </button>
             )}
          </form>
      </div>

      {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', margin: '4rem 0' }}><Loader className="spin" size={32} color="var(--accent)" /></div>
      ) : history.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
              No historical alert data found {activeQuery ? `for "${activeQuery}"` : ''}.
          </div>
      ) : (
          <>
            {/* Charts Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                
                {/* Temperature Chronology Line Chart */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Temperature Fluctuations</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <LineChart data={lineChartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                                <XAxis dataKey="time" stroke="var(--text-secondary)" fontSize={12} />
                                <YAxis stroke="var(--text-secondary)" fontSize={12} unit="°C" />
                                <RechartsTooltip 
                                    contentStyle={{ backgroundColor: 'var(--panel-bg)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                    labelStyle={{ fontWeight: 'bold', color: 'var(--text-primary)' }}
                                />
                                <Line type="monotone" dataKey="temperature" stroke="var(--accent)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Severity Distribution Bar Chart */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Distributions of Risks</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={barChartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
                                <YAxis stroke="var(--text-secondary)" fontSize={12} allowDecimals={false} />
                                <RechartsTooltip 
                                    contentStyle={{ backgroundColor: 'var(--panel-bg)', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                    cursor={{fill: 'rgba(0,0,0,0.05)'}}
                                />
                                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                    {barChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Database Log</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>City</th>
                    <th>Temperature</th>
                    <th>Severity</th>
                    <th>Users Alerted</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((record) => (
                    <tr key={record._id}>
                      <td>{new Date(record.timestamp).toLocaleString()}</td>
                      <td><strong>{record.city}</strong></td>
                      <td>{record.temperature}°C</td>
                      <td>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: '1rem',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          backgroundColor: `rgba(var(--${record.severity.toLowerCase()}-risk-rgb, 128,128,128), 0.1)`,
                          color: `var(--${record.severity.toLowerCase()}-risk)`
                        }}>
                          {record.severity}
                        </span>
                      </td>
                      <td>{record.usersNotified}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
      )}
    </div>
  );
};

export default HistoryPage;
