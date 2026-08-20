import { useState } from 'react';

export default function ReportModal({ isOpen, onClose, onSubmit, selectedCoords }) {
  const [type, setType] = useState('Trânsito Lento');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ 
      type, 
      description, 
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    });
    setDescription('');
    onClose();
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h3 style={{ marginTop: 0, marginBottom: '10px' }}>Reportar Incidente</h3>
        {selectedCoords && (
          <p style={styles.subtext}>📍 Local selecionado manualmente no mapa</p>
        )}
        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Tipo de Incidente:</label>
          <select 
            value={type} 
            onChange={(e) => setType(e.target.value)}
            style={styles.input}
          >
            <option value="Trânsito Lento">🔴 Trânsito Lento</option>
            <option value="Acidente">⚠️ Acidente</option>
            <option value="Obras">🚧 Obras na Via</option>
            <option value="Policia">🚔 Fiscalização / Blitz</option>
          </select>

          <label style={styles.label}>Descrição (opcional):</label>
          <input 
            type="text" 
            placeholder="Ex: Parado perto da Maianga"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={styles.input}
          />

          <div style={styles.actions}>
            <button type="button" onClick={onClose} style={styles.cancelBtn}>Cancelar</button>
            <button type="submit" style={styles.submitBtn}>Publicar Alerta</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 9999,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modal: {
    background: '#fff',
    padding: '20px',
    borderRadius: '12px',
    width: '85%',
    maxWidth: '400px',
    color: '#333'
  },
  subtext: { fontSize: '12px', color: '#e67e22', margin: '0 0 10px 0' },
  label: { display: 'block', marginTop: '10px', fontWeight: 'bold', fontSize: '14px' },
  input: { width: '100%', padding: '10px', marginTop: '5px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' },
  actions: { marginTop: '20px', display: 'flex', justifyContent: 'space-between' },
  cancelBtn: { padding: '10px 15px', background: '#ccc', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  submitBtn: { padding: '10px 15px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }
};
