import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Thermometer, Wind, CloudRain, Map as MapIcon, ShieldAlert, Radio, Loader, AlertTriangle, ArrowLeft } from 'lucide-react';

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // We do NOT use localStorage tracking anymore. Pure query string usage.
    const queryParams = new URLSearchParams(location.search);
    const city = queryParams.get('city');
    const lat = queryParams.get('lat');
    const lon = queryParams.get('lon');

    if (!city && (!lat || !lon)) {
        // Automatically throw them home if there is no query
        navigate('/');
        return;
    }

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
            let url = `${API_BASE}/api/alert?`;
            
            if (city) url += `city=${encodeURIComponent(city)}`;
            else url += `lat=${lat}&lon=${lon}`;
            
            const res = await axios.get(url);
            setData(res.data);

            if (res.data.severity === 'HIGH' && Notification.permission === 'granted') {
                new Notification('High Disaster Risk!', {
                    body: `Severe weather detected in ${res.data.city}: ${res.data.message}`
                });
            }
        } catch (e) {
            setError(e.response?.data?.message || 'API unavailable. Could not fetch data.');
        }
        setLoading(false);
    };

    fetchData();
  }, [location.search, navigate]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission();
    }
  }, []);

  return (
    <div style={{ maxWidth: '750px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
      {error && (
          <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--high-risk)', color: 'var(--high-risk)', marginBottom: '1rem', width: '100%', textAlign: 'center' }}>
              <AlertTriangle size={20} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} /> {error}
          </div>
      )}

      {loading && <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem', gap: '1rem' }}>
          <Loader className="spin" size={32} color="var(--accent)" />
          <div style={{ color: 'var(--text-secondary)' }}>Scanning Environmental Data...</div>
      </div>}

      {!loading && data && (
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', width: '100%', marginBottom: '2rem' }}>
              {/* Header */}
              <div style={{ padding: '2.5rem', textAlign: 'center', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                  <h2 style={{ fontSize: '2.5rem', margin: 0 }}>{data.city}</h2>
                  <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '1.1rem' }}>Real-time Disaster Monitor</p>
              </div>

              {/* Severity Banner */}
              <div style={{ padding: '2.5rem' }}>
                  <div style={{ 
                      padding: '1.5rem 2rem', 
                      borderRadius: '1rem', 
                      backgroundColor: `rgba(var(--${data.severity.toLowerCase()}-risk-rgb, 128,128,128), 0.1)`,
                      borderLeft: `5px solid var(--${data.severity.toLowerCase()}-risk)`,
                      marginBottom: '1.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem'
                   }}>
                      <ShieldAlert size={28} color={`var(--${data.severity.toLowerCase()}-risk)`} />
                      <div>
                          <strong style={{ color: `var(--${data.severity.toLowerCase()}-risk)`, fontSize: '1.2rem', display: 'block' }}>{data.severity} RISK</strong>
                          <div style={{ fontSize: '0.9rem' }}>{data.message}</div>
                      </div>
                  </div>

                  {/* Metrics */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', margin: '3rem 0 1rem 0', padding: '0 1rem' }}>
                      <div style={{ textAlign: 'center' }}>
                          <Thermometer size={40} color="#f97316" style={{ margin: '0 auto' }} />
                          <div style={{ fontWeight: 'bold', fontSize: '1.8rem', marginTop: '0.75rem' }}>{data.temperature}°C</div>
                          <div style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Temperature</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                          <CloudRain size={40} color="#3b82f6" style={{ margin: '0 auto' }} />
                          <div style={{ fontWeight: 'bold', fontSize: '1.8rem', marginTop: '0.75rem' }}>{data.rain}mm</div>
                          <div style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Rainfall</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                          <Wind size={40} color="#a8a29e" style={{ margin: '0 auto' }} />
                          <div style={{ fontWeight: 'bold', fontSize: '1.8rem', marginTop: '0.75rem' }}>{data.wind}</div>
                          <div style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Wind (m/s)</div>
                      </div>
                  </div>
              </div>

              {/* Footer Actions */}
              <div style={{ padding: '1.5rem 2.5rem', marginTop: 'auto', background: 'rgba(0,0,0,0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <Radio size={16} color="var(--accent)" /> 
                      <span>Broadcast: <strong style={{ color: 'var(--text-primary)' }}>{data.usersNotified} alerted</strong></span>
                  </div>
                  <button 
                    className="btn" 
                    style={{ padding: '0.6rem 1.2rem', fontSize: '0.95rem' }} 
                    onClick={() => navigate(`/map`, { state: { lat: data.latitude, lon: data.longitude, city: data.city, severity: data.severity } })}
                  >
                      <MapIcon size={16} /> Radar Map
                  </button>
              </div>
          </div>
      )}

      {/* New Search Button Placed at Bottom */}
      <div style={{ marginTop: '1rem' }}>
          <button className="btn" style={{ background: 'var(--panel-bg)', color: 'var(--text-primary)', border: '1px solid rgba(0,0,0,0.1)', padding: '0.75rem 2rem' }} onClick={() => navigate('/')}>
            <ArrowLeft size={18} /> New Search
          </button>
      </div>

    </div>
  );
};

export default DashboardPage;
