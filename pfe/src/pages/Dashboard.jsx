import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { formatDateFr } from '../utils/format';
import { canManageFacturation } from '../utils/roles';

const todayStr = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

const rdvDateStr = (r) => {
  if (!r.date) return '';
  return typeof r.date === 'string' ? r.date.slice(0, 10) : String(r.date).slice(0, 10);
};

const Dashboard = () => {
  const { user } = useAuth();
  const role = user?.role;
  const showFactures = canManageFacturation(role);
  const [stats, setStats] = useState({ patients: 0, medecins: 0, rdvs: 0, factures: 0 });
  const [rdvs, setRdvs] = useState([]);
  const [factures, setFactures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setError('');
      setLoading(true);
      try {
        const requests = [
          api.get('/patients'),
          api.get('/medecins'),
          api.get('/rendez-vous'),
          showFactures ? api.get('/factures') : Promise.resolve({ data: [] }),
        ];
        const [patRes, medRes, rdvRes, facRes] = await Promise.all(requests);
        if (!cancelled) {
          setRdvs(rdvRes.data);
          setFactures(facRes.data);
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
  }, [showFactures]);

  const today = todayStr();

  const rdvsToday = useMemo(
    () => rdvs
      .filter((r) => rdvDateStr(r) === today && r.statut !== 'annulé')
      .sort((a, b) => String(a.heure).localeCompare(String(b.heure))),
    [rdvs, today],
  );

  const unpaidFactures = useMemo(
    () => factures.filter((f) => f.etat !== 'payée'),
    [factures],
  );

  const unpaidTotal = useMemo(
    () => unpaidFactures.reduce((sum, f) => {
      const paid = (f.paiements || []).reduce((s, p) => s + Number(p.montant), 0);
      return sum + Math.max(0, Number(f.montant) - paid);
    }, 0),
    [unpaidFactures],
  );

  if (loading) {
    return <Spinner label="Chargement du tableau de bord…" />;
  }

  return (
    <div className="page">
      <h2>Tableau de bord</h2>
      <p className="page__intro">
        Bienvenue{user?.name ? `, ${user.name}` : ''}. Aujourd’hui : {formatDateFr(today)}.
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
          <div className="stat-card__label">RDV aujourd’hui</div>
          <div className="stat-card__value">{rdvsToday.length}</div>
        </div>
        {showFactures ? (
          <div className="stat-card stat-card--f">
            <div className="stat-card__label">Factures impayées</div>
            <div className="stat-card__value">{unpaidFactures.length}</div>
          </div>
        ) : (
          <div className="stat-card stat-card--r">
            <div className="stat-card__label">Rendez-vous (total)</div>
            <div className="stat-card__value">{stats.rdvs}</div>
          </div>
        )}
      </div>

      <div className="dashboard-sections">
        <div className="card">
          <div className="dashboard-section__head">
            <h3 className="card__title">Rendez-vous du jour</h3>
            <Link to="/rendez-vous" className="btn btn-ghost btn-sm">Voir tout</Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Heure</th>
                  <th>Patient</th>
                  <th>Médecin</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {rdvsToday.length === 0 ? (
                  <tr><td colSpan={4} className="empty">Aucun rendez-vous aujourd’hui.</td></tr>
                ) : (
                  rdvsToday.map((r) => (
                    <tr key={r.id}>
                      <td>{r.heure?.slice(0, 5) || '—'}</td>
                      <td>{r.patient?.nom} {r.patient?.prenom}</td>
                      <td>{r.medecin?.nom || '—'}</td>
                      <td><span className="badge">{r.statut}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showFactures ? (
          <div className="card">
            <div className="dashboard-section__head">
              <h3 className="card__title">Factures impayées</h3>
              <Link to="/factures" className="btn btn-ghost btn-sm">Gérer</Link>
            </div>
            {unpaidFactures.length > 0 ? (
              <p className="dashboard-section__summary">
                {unpaidFactures.length} facture{unpaidFactures.length > 1 ? 's' : ''} — reste à encaisser :{' '}
                <strong>{unpaidTotal.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH</strong>
              </p>
            ) : null}
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Patient</th>
                    <th>Montant</th>
                    <th>État</th>
                  </tr>
                </thead>
                <tbody>
                  {unpaidFactures.length === 0 ? (
                    <tr><td colSpan={4} className="empty">Toutes les factures sont payées.</td></tr>
                  ) : (
                    unpaidFactures.map((f) => (
                      <tr key={f.id}>
                        <td>{f.id}</td>
                        <td>{f.patient?.nom} {f.patient?.prenom}</td>
                        <td>{Number(f.montant).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH</td>
                        <td>
                          <span className={f.etat === 'partiellement payée' ? 'badge badge--warn' : 'badge'}>
                            {f.etat}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Dashboard;
