import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { collection, addDoc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import ReportModal from './ReportModal';
import SearchBox from './SearchBox';
import 'leaflet/dist/leaflet.css';

const createCustomIcon = (color) => L.divIcon({
  className: 'custom-pin',
  html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.5);"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const icons = {
  'Trânsito Lento': createCustomIcon('#e74c3c'),
  'Acidente': createCustomIcon('#e67e22'),
  'Obras': createCustomIcon('#f1c40f'),
  'Policia': createCustomIcon('#3498db')
};

function LocationMarker({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 15);
  }, [position, map]);

  return position ? (
    <Marker position={position}>
      <Popup>Sua localização atual</Popup>
    </Marker>
  ) : null;
}

function MapClickHandler({ onClickMap }) {
  useMapEvents({
    click(e) {
      onClickMap([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function Map() {
  const defaultPosition = [-8.8383, 13.2344]; 
  const [userPosition, setUserPosition] = useState(null);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [reports, setReports] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserPosition([pos.coords.latitude, pos.coords.longitude]),
        (err) => console.log(err)
      );
    }

    // Buscar alertas em tempo real do Firebase
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liveReports = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReports(liveReports);
    }, (error) => {
      console.log("Erro no Firestore (configure suas chaves):", error);
    });

    return () => unsubscribe();
  }, []);

  const handleMapClick = (coords) => {
    setSelectedPosition(coords);
    setIsModalOpen(true);
  };

  const handleAddReport = async (reportData) => {
    const coords = selectedPosition || userPosition || defaultPosition;
    try {
      await addDoc(collection(db, 'reports'), {
        ...reportData,
        position: coords,
        createdAt: new Date()
      });
    } catch (e) {
      console.error("Erro ao salvar alerta no banco:", e);
    }
    setSelectedPosition(null);
  };

  return (
    <div style={{ position: 'relative', height: '100vh', width: '100vw' }}>
      
      <div style={styles.header}>
        <h1 style={styles.title}>BinMaps 📍</h1>
        <span style={styles.subtitle}>Luanda ao vivo</span>
      </div>

      <MapContainer center={defaultPosition} zoom={13} style={{ height: '100vh', width: '100vw' }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <SearchBox />
        <LocationMarker position={userPosition} />
        <MapClickHandler onClickMap={handleMapClick} />

        {reports.map((report) => (
          <Marker 
            key={report.id} 
            position={report.position}
            icon={icons[report.type] || createCustomIcon('#9b59b6')}
          >
            <Popup>
              <strong>{report.type}</strong><br />
              {report.description || 'Sem detalhes'}<br />
              <small>Publicado às: {report.timestamp}</small>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {reports.length > 0 && (
        <div style={styles.feed}>
          <small style={{ fontWeight: 'bold', color: '#555' }}>ALERTAS ATIVOS ({reports.length}):</small>
          <div style={{ maxHeight: '70px', overflowY: 'auto' }}>
            {reports.map((r) => (
              <div key={r.id} style={styles.feedItem}>
                <strong>{r.type}</strong> - {r.description || 'Sem detalhes'} <small>({r.timestamp})</small>
              </div>
            ))}
          </div>
        </div>
      )}

      <button onClick={() => { setSelectedPosition(null); setIsModalOpen(true); }} style={styles.fab}>
        + Reportar Trânsito
      </button>

      <ReportModal 
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedPosition(null); }}
        onSubmit={handleAddReport}
        selectedCoords={selectedPosition}
      />
    </div>
  );
}

const styles = {
  header: {
    position: 'absolute', top: '12px', right: '12px', zIndex: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: '6px 14px',
    borderRadius: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.2)', textAlign: 'right'
  },
  title: { margin: 0, fontSize: '16px', color: '#1a1a1a', fontWeight: 'bold' },
  subtitle: { fontSize: '9px', color: '#666', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' },
  fab: {
    position: 'fixed', bottom: '30px', right: '20px', zIndex: 9999,
    backgroundColor: '#e74c3c', color: '#fff', border: 'none',
    padding: '14px 20px', borderRadius: '30px', fontSize: '15px',
    fontWeight: 'bold', boxShadow: '0 4px 10px rgba(0,0,0,0.4)', cursor: 'pointer'
  },
  feed: {
    position: 'fixed', bottom: '90px', left: '10px', right: '10px', zIndex: 9998,
    backgroundColor: 'rgba(255, 255, 255, 0.95)', padding: '10px',
    borderRadius: '8px', boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
  },
  feedItem: { fontSize: '12px', padding: '3px 0', borderBottom: '1px solid #eee', color: '#333' }
};
