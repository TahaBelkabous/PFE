import { useEffect, useState, useMemo } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { formatDateFr } from '../utils/format';
import { canManageFacturation } from '../utils/roles';

const Factures = () => {
  const { user } = useAuth();
  const role = user?.role;
  const [factures, setFactures] = useState([]);
  const [rdvs, setRdvs] = useState([]);
  const [form, setForm] = useState({ rendez_vous_id: '', montant: '' });
  const [payForm, setPayForm] = useState({ facture_id: '', montant: '', mode: 'Espèces', date: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canEdit = canManageFacturation(role);

  const fetchAll = async () => {
    setError('');
    try {
      const [fRes, rRes] = await Promise.all([
        api.get('/factures'),
        api.get('/rendez-vous'),
      ]);
      setFactures(fRes.data);
      setRdvs(rRes.data);
    } catch {
      setError('Impossible de charger les factures.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!canEdit) return;
    fetchAll();
  }, [canEdit]);

  const rdvSansFacture = useMemo(() => {
    const ids = new Set(factures.map((f) => f.rendez_vous_id));
    return rdvs.filter((r) => !ids.has(r.id));
  }, [rdvs, factures]);

  const handleFactureSubmit = async (e) => {
    e.preventDefault();
    if (!canEdit) return;
    setError('');
    setSaving(true);
    try {
      await api.post('/factures', {
        rendez_vous_id: Number(form.rendez_vous_id),
        montant: form.montant,
      });
      setForm({ rendez_vous_id: '', montant: '' });
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur à la création de la facture.');
    } finally {
      setSaving(false);
    }
  };

  const handlePaiementSubmit = async (e) => {
    e.preventDefault();
    if (!canEdit) return;
    setError('');
    setSaving(true);
    try {
      await api.post('/paiements', {
        facture_id: Number(payForm.facture_id),
        montant: payForm.montant,
        mode: payForm.mode,
        date: payForm.date || undefined,
      });
      setPayForm({ facture_id: '', montant: '', mode: 'Espèces', date: '' });
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Paiement refusé (montant trop élevé ?).');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async (id) => {
    setError('');
    try {
      const res = await api.get(`/factures/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `facture-${id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Impossible de générer le PDF.');
    }
  };

  const handleDelete = async (id) => {
    if (!canEdit) return;
    if (!confirm('Supprimer cette facture ?')) return;
    setError('');
    try {
      await api.delete(`/factures/${id}`);
      await fetchAll();
    } catch {
      setError('Suppression impossible.');
    }
  };

  if (loading) {
    return <Spinner label="Chargement…" />;
  }

  const badgeClass = (etat) => {
    if (etat === 'payée') return 'badge badge--ok';
    if (etat === 'partiellement payée') return 'badge badge--warn';
    return 'badge';
  };

  return (
    <div className="page">
      <h2>Factures &amp; paiements</h2>
    
      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}

      <div className="card">
        <h3 className="card__title">Nouvelle facture</h3>
        <form onSubmit={handleFactureSubmit}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="rendez_vous_id">Rendez-vous</label>
              <select
                id="rendez_vous_id"
                className="select"
                value={form.rendez_vous_id}
                onChange={(e) => setForm({ ...form, rendez_vous_id: e.target.value })}
                required
              >
                <option value="">— Choisir un RDV sans facture —</option>
                {rdvSansFacture.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.patient?.nom} {r.patient?.prenom} — {r.medecin?.nom} — {r.date} {r.heure}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="montant">Montant (DH)</label>
              <input
                id="montant"
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={form.montant}
                onChange={(e) => setForm({ ...form, montant: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving || rdvSansFacture.length === 0}>
              Créer la facture
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3 className="card__title">Enregistrer un paiement</h3>
        <form onSubmit={handlePaiementSubmit}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="facture_id">Facture</label>
              <select
                id="facture_id"
                className="select"
                value={payForm.facture_id}
                onChange={(e) => setPayForm({ ...payForm, facture_id: e.target.value })}
                required
              >
                <option value="">— Choisir —</option>
                {factures.map((f) => (
                  <option key={f.id} value={f.id}>
                    #{f.id} — {f.patient?.nom} — {Number(f.montant).toFixed(2)} DH ({f.etat})
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="pmontant">Montant</label>
              <input
                id="pmontant"
                className="input"
                type="number"
                min="0.01"
                step="0.01"
                value={payForm.montant}
                onChange={(e) => setPayForm({ ...payForm, montant: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="mode">Mode</label>
              <select id="mode" className="select" value={payForm.mode} onChange={(e) => setPayForm({ ...payForm, mode: e.target.value })}>
                <option value="Espèces">Espèces</option>
                <option value="Carte">Carte</option>
                <option value="Virement">Virement</option>
                <option value="Chèque">Chèque</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="pdate">Date</label>
              <input id="pdate" className="input" type="date" value={payForm.date} onChange={(e) => setPayForm({ ...payForm, date: e.target.value })} />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving || factures.length === 0}>
              Enregistrer le paiement
            </button>
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Patient</th>
              <th>RDV</th>
              <th>Montant</th>
              <th>État</th>
              <th>Paiements</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {factures.length === 0 ? (
              <tr><td colSpan={7} className="empty">Aucune facture.</td></tr>
            ) : (
              factures.map((f) => (
                <tr key={f.id}>
                  <td>{f.id}</td>
                  <td>{f.patient?.nom} {f.patient?.prenom}</td>
                  <td>#{f.rendez_vous_id}</td>
                  <td>{Number(f.montant).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH</td>
                  <td><span className={badgeClass(f.etat)}>{f.etat}</span></td>
                  <td>
                    {(f.paiements || []).length === 0 ? (
                      '—'
                    ) : (
                      <ul style={{ margin: 0, paddingLeft: '1.1rem', textAlign: 'left' }}>
                        {f.paiements.map((p) => (
                          <li key={p.id}>{formatDateFr(p.date)} — {Number(p.montant).toFixed(2)} DH ({p.mode})</li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleDownloadPdf(f.id)}>PDF</button>
                    {' '}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(f.id)}>Supprimer</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Factures;
