import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import MedecinProfileBanner from '../components/MedecinProfileBanner';
import Spinner from '../components/Spinner';
import { formatDateTimeFr } from '../utils/format';

const rdvDateStr = (r) => {
  if (!r.date) return '';
  return typeof r.date === 'string' ? r.date.slice(0, 10) : String(r.date).slice(0, 10);
};

const Planning = () => {
  const { user } = useAuth();
  const [rdvs, setRdvs] = useState([]);
  const [medecins, setMedecins] = useState([]);
  const [filtremedecin, setFiltremedecin] = useState('');
  const [filtreDate, setFiltreDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAll = async () => {
    setError('');
    try {
      const [rdvRes, medRes] = await Promise.all([
        api.get('/rendez-vous'),
        api.get('/medecins'),
      ]);
      setRdvs(rdvRes.data);
      setMedecins(medRes.data);
    } catch {
      setError('Impossible de charger le planning.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const rdvFiltres = rdvs.filter((r) => {
    const matchMedecin = filtremedecin
      ? String(r.medecin_id) === String(filtremedecin)
      : true;
    const matchDate = filtreDate ? rdvDateStr(r) === filtreDate : true;
    return matchMedecin && matchDate;
  });

  if (loading) {
    return <Spinner label="Chargement du planning…" />;
  }

  return (
    <div className="page">
      <h2>Planning</h2>

      <MedecinProfileBanner user={user} />

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}

      <div className="card">
        <div className="toolbar">
          <div className="field">
            <span className="field__label">Médecin</span>
            <select className="select" value={filtremedecin} onChange={(e) => setFiltremedecin(e.target.value)} aria-label="Filtrer par médecin">
              <option value="">Tous les médecins</option>
              {medecins.map((m) => (
                <option key={m.id} value={m.id}>{m.nom}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <span className="field__label">Date</span>
            <input className="input" type="date" value={filtreDate} onChange={(e) => setFiltreDate(e.target.value)} />
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => { setFiltremedecin(''); setFiltreDate(''); }}>
            Réinitialiser
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Médecin</th>
              <th>Date &amp; heure</th>
              <th>Motif</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {rdvFiltres.length === 0 ? (
              <tr><td colSpan={5} className="empty">Aucun rendez-vous pour ces critères.</td></tr>
            ) : (
              rdvFiltres.map((r) => (
                <tr key={r.id}>
                  <td>{r.patient?.nom} {r.patient?.prenom}</td>
                  <td>{r.medecin?.nom}</td>
                  <td>{formatDateTimeFr(`${rdvDateStr(r)}T${(r.heure || '').slice(0, 5)}`)}</td>
                  <td>{r.motif || '—'}</td>
                  <td><span className="badge">{r.statut}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Planning;
