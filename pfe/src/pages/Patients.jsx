import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import MedecinProfileBanner from '../components/MedecinProfileBanner';
import { formatDateFr } from '../utils/format';
import { canManagePatients, isMedecin } from '../utils/roles';

const Patients = () => {
  const { user } = useAuth();
  const role = user?.role;
  const [patients, setPatients] = useState([]);
  const [q, setQ] = useState('');
  const [form, setForm] = useState({ nom: '', prenom: '', tel: '', date_naissance: '', adresse: '' });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchPatients = async (showSpinner) => {
    setError('');
    if (showSpinner) setLoading(true);
    try {
      const res = await api.get('/patients', { params: q.trim() ? { q: q.trim() } : {} });
      setPatients(res.data);
    } catch {
      setError('Impossible de charger les patients.');
    } finally {
      if (showSpinner) setLoading(false);
    }
  };

  useEffect(() => {
    const delay = q.trim() ? 350 : 0;
    const t = setTimeout(() => {
      fetchPatients(delay === 0);
    }, delay);
    return () => clearTimeout(t);
  }, [q]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({ nom: '', prenom: '', tel: '', date_naissance: '', adresse: '' });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/patients/${editId}`, form);
      } else {
        await api.post('/patients', form);
      }
      resetForm();
      await fetchPatients(false);
    } catch {
      setError('Erreur lors de l’enregistrement.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (patient) => {
    setForm({
      nom: patient.nom,
      prenom: patient.prenom,
      tel: patient.tel || '',
      date_naissance: patient.date_naissance ? String(patient.date_naissance).slice(0, 10) : '',
      adresse: patient.adresse || '',
    });
    setEditId(patient.id);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce patient ?')) return;
    setError('');
    try {
      await api.delete(`/patients/${id}`);
      await fetchPatients(false);
    } catch {
      setError('Suppression impossible.');
    }
  };

  if (loading) {
    return <Spinner label="Chargement des patients…" />;
  }

  const canEdit = canManagePatients(role);

  return (
    <div className="page">
      <h2>Patients</h2>

      <MedecinProfileBanner user={user} />

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div className="field">
          <label htmlFor="search">Recherche</label>
          <input
            id="search"
            className="input"
            placeholder="Nom, prénom ou téléphone…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {canEdit ? (
        <div className="card">
          <h3 className="card__title">{editId ? 'Modifier un patient' : 'Nouveau patient'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="nom">Nom</label>
                <input id="nom" className="input" name="nom" value={form.nom} onChange={handleChange} required />
              </div>
              <div className="field">
                <label htmlFor="prenom">Prénom</label>
                <input id="prenom" className="input" name="prenom" value={form.prenom} onChange={handleChange} required />
              </div>
              <div className="field">
                <label htmlFor="tel">Téléphone</label>
                <input id="tel" className="input" name="tel" value={form.tel} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="date_naissance">Date de naissance</label>
                <input id="date_naissance" className="input" name="date_naissance" type="date" value={form.date_naissance} onChange={handleChange} />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="adresse">Adresse</label>
                <input id="adresse" className="input" name="adresse" value={form.adresse} onChange={handleChange} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Enregistrement…' : editId ? 'Enregistrer' : 'Ajouter'}
              </button>
              {editId ? (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Annuler</button>
              ) : null}
            </div>
          </form>
        </div>
      ) : (
        <p className="page__intro">
          {isMedecin(role)
            ? 'Patients avec lesquels vous avez eu au moins un rendez-vous. Accès au dossier médical uniquement pour ces patients.'
            : 'Consultation des patients et accès au dossier médical.'}
        </p>
      )}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Tél.</th>
              <th>Naissance</th>
              <th>Adresse</th>
              <th>Dossier</th>
              {canEdit ? <th>Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {patients.length === 0 ? (
              <tr>
                <td colSpan={canEdit ? 7 : 6} className="empty">Aucun patient.</td>
              </tr>
            ) : (
              patients.map((p) => (
                <tr key={p.id}>
                  <td>{p.nom}</td>
                  <td>{p.prenom}</td>
                  <td>{p.tel || '—'}</td>
                  <td>{formatDateFr(p.date_naissance)}</td>
                  <td>{p.adresse || '—'}</td>
                  <td>
                    <Link to={`/dossiers/${p.id}`} className="btn btn-ghost btn-sm">Voir dossier</Link>
                  </td>
                  {canEdit ? (
                    <td>
                      <div className="cell-actions">
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleEdit(p)}>Modifier</button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Supprimer</button>
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Patients;
