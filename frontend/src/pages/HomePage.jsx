import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Navigation } from 'lucide-react';

const HomePage = () => {
  const [city, setCity] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (city.trim()) {
      navigate(`/dashboard?city=${encodeURIComponent(city.trim())}`);
    }
  };

  const handleLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoLoading(false);
        navigate(`/dashboard?lat=${position.coords.latitude}&lon=${position.coords.longitude}`);
      },
      (error) => {
        setGeoLoading(false);
        alert('Unable to retrieve your location. Please check browser permissions.');
      }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center' }}>
      <div className="glass-panel" style={{ padding: '3rem', maxWidth: '500px', width: '100%' }}>
        <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Global Real-Time Alerts</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem', lineHeight: 1.6 }}>
          Monitor extreme weather patterns, classify risks, and secure environments instantly using our state-of-the-art geospatial tracking.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <MapPin size={20} color="var(--text-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="input-control"
              placeholder="Enter City Name..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              style={{ paddingLeft: '3rem' }}
              disabled={geoLoading}
              required
            />
          </div>
          <button type="submit" className="btn" disabled={geoLoading} style={{ width: '100%', padding: '1rem' }}>
            <Search size={20} />
            Check Location
          </button>
          
          <div style={{ position: 'relative', margin: '0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            OR
          </div>

          <button 
            type="button" 
            onClick={handleLocation} 
            disabled={geoLoading} 
            className="btn" 
            style={{ width: '100%', padding: '1rem', backgroundColor: 'var(--panel-bg)', color: 'var(--text-primary)', border: '1px solid rgba(0,0,0,0.1)' }}>
            <Navigation size={20} color="var(--accent)" />
            {geoLoading ? "Detecting Coordinates..." : "Use My Location"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default HomePage;
