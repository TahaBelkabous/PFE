import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ patients: 0, medecins: 0, rdvs: 0, factures: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setError('');
      setLoading(true);
      try {
        const [patRes, medRes, rdvRes, facRes] = await Promise.all([
          api.get('/patients'),
          api.get('/medecins'),
          api.get('/rendez-vous'),
          api.get('/factures'),
        ]);
        if (!cancelled) {
          setStats({
            patients: patRes.data.length,
            medecins: medRes.data.length,
            rdvs: rdvRes.data.length,
            factures: facRes.data.length,
          });
        }
      } catch {
        if (!cancelled) {
          setError('Impossible de charger les statistiques. Vérifiez que l’API Laravel est démarrée.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return <Spinner label="Chargement du tableau de bord…" />;
  }

  return (
    <div className="page">
      <h2>Tableau de bord</h2>
      <p className="page__intro">
        Bienvenue{user?.name ? `, ${user.name}` : ''}. Vue d’ensemble de l’activité.
      </p>

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card__label">Patients</div>
          <div className="stat-card__value">{stats.patients}</div>
        </div>
        <div className="stat-card stat-card--m">
          <div className="stat-card__label">Médecins</div>
          <div className="stat-card__value">{stats.medecins}</div>
        </div>
        <div className="stat-card stat-card--r">
          <div className="stat-card__label">Rendez-vous</div>
          <div className="stat-card__value">{stats.rdvs}</div>
        </div>
        <div className="stat-card stat-card--f">
          <div className="stat-card__label">Factures</div>
          <div className="stat-card__value">{stats.factures}</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
