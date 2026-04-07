import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { ArrowLeft } from 'lucide-react';

const MapPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { lat, lon, city, severity } = location.state || {};

  if (!lat || !lon) {
    return (
      <div style={{ textAlign: 'center', marginTop: '4rem' }}>
        <p>No location data available.</p>
        <button className="btn" onClick={() => navigate('/')}>Go Home</button>
      </div>
    );
  }

  const severityColors = {
    LOW: '#10b981',
    MEDIUM: '#eab308',
    HIGH: '#ef4444'
  };
  const color = severityColors[severity] || '#3b82f6';

  // Create a customized SVG marker div icon to override standard blue markers
  const customMarkerIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `<svg width="32" height="32" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3" fill="white"></circle></svg>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
  });

  return (
    <div>
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Disaster Visualization Map - {city}</h2>
        
        <div style={{ height: '60vh', width: '100%', borderRadius: '0.5rem', overflow: 'hidden' }}>
          <MapContainer center={[lat, lon]} zoom={12} style={{ height: '100%', width: '100%' }}>
            {/* Standard OSM maps */}
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            
            <Circle 
              center={[lat, lon]} 
              pathOptions={{ fillColor: color, color: color, fillOpacity: 0.3 }} 
              radius={8000} 
            />

            <Marker position={[lat, lon]} icon={customMarkerIcon}>
              <Popup>
                <div style={{ textAlign: 'center', color: '#0f172a', padding: '0.5rem' }}>
                  <h3 style={{ margin: '0 0 0.5rem 0' }}>{city}</h3>
                  <div style={{ 
                    padding: '0.4rem 0.5rem', 
                    background: color, 
                    color: 'white', 
                    borderRadius: '0.25rem',
                    fontWeight: 'bold',
                    fontSize: '0.8rem',
                    marginBottom: '0.5rem'
                  }}>
                    {severity} RISK
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Epicenter coordinates verified
                  </div>
                </div>
              </Popup>
            </Marker>
          </MapContainer>
        </div>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button className="btn" style={{ background: 'var(--panel-bg)', color: 'var(--text-primary)', border: '1px solid rgba(0,0,0,0.1)', padding: '0.75rem 2rem' }} onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
      </div>
    </div>
  );
};

export default MapPage;
