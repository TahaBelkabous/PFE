import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { formatDateTimeFr } from '../utils/format';
import { canManagePlanning } from '../utils/roles';

const rdvDateStr = (r) => {
  if (!r.date) return '';
  const d = typeof r.date === 'string' ? r.date : String(r.date).slice(0, 10);
  return d;
};

const RendezVous = () => {
  const { user } = useAuth();
  const role = user?.role;
  const [rdvs, setRdvs] = useState([]);
  const [patients, setPatients] = useState([]);
  const [medecins, setMedecins] = useState([]);
  const [form, setForm] = useState({
    patient_id: '',
    medecin_id: '',
    date: '',
    heure: '',
    motif: '',
    statut: 'planifié',
  });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canEdit = canManagePlanning(role);

  const fetchAll = async () => {
    setError('');
    try {
      const [rdvRes, patRes, medRes] = await Promise.all([
        api.get('/rendez-vous'),
        api.get('/patients'),
        api.get('/medecins'),
      ]);
      setRdvs(rdvRes.data);
      setPatients(patRes.data);
      setMedecins(medRes.data);
    } catch {
      setError('Impossible de charger les données.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm({
      patient_id: '',
      medecin_id: '',
      date: '',
      heure: '',
      motif: '',
      statut: 'planifié',
    });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      patient_id: Number(form.patient_id),
      medecin_id: Number(form.medecin_id),
      date: form.date,
      heure: form.heure,
      motif: form.motif || null,
      statut: form.statut,
    };
    try {
      if (editId) {
        await api.put(`/rendez-vous/${editId}`, payload);
      } else {
        await api.post('/rendez-vous', payload);
      }
      resetForm();
      await fetchAll();
    } catch (err) {
      const msg = err.response?.data?.message;
      const errs = err.response?.data?.errors;
      if (errs?.heure?.[0]) {
        setError(errs.heure[0]);
      } else if (typeof msg === 'string') {
        setError(msg);
      } else {
        setError('Conflit d’horaire ou données invalides (CDC F4).');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (r) => {
    setForm({
      patient_id: String(r.patient_id ?? ''),
      medecin_id: String(r.medecin_id ?? ''),
      date: rdvDateStr(r),
      heure: r.heure ? String(r.heure).slice(0, 5) : '',
      motif: r.motif || '',
      statut: r.statut || 'planifié',
    });
    setEditId(r.id);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce rendez-vous ?')) return;
    setError('');
    try {
      await api.delete(`/rendez-vous/${id}`);
      await fetchAll();
    } catch {
      setError('Suppression impossible.');
    }
  };

  if (loading) {
    return <Spinner label="Chargement des rendez-vous…" />;
  }

  const noPatients = patients.length === 0;
  const noMedecins = medecins.length === 0;

  return (
    <div className="page">
      <h2>Rendez-vous</h2>
      <p className="page__intro">
        {canEdit
          ? 'Planification avec contrôle de conflit (même médecin / même date / même heure). Statuts : planifié, annulé, terminé (CDC F4).'
          : 'Consultation de votre planning (rôle médecin).'}
      </p>

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}
      {canEdit && (noPatients || noMedecins) ? (
        <div className="alert alert-error" role="status">
          {noPatients ? 'Ajoutez des patients. ' : ''}
          {noMedecins ? 'Ajoutez des médecins.' : ''}
        </div>
      ) : null}

      {canEdit ? (
        <div className="card">
          <h3 className="card__title">{editId ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid form-grid--wide">
              <div className="field">
                <label htmlFor="patient_id">Patient</label>
                <select id="patient_id" className="select" name="patient_id" value={form.patient_id} onChange={handleChange} required disabled={noPatients}>
                  <option value="">— Choisir —</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.nom} {p.prenom}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="medecin_id">Médecin</label>
                <select id="medecin_id" className="select" name="medecin_id" value={form.medecin_id} onChange={handleChange} required disabled={noMedecins}>
                  <option value="">— Choisir —</option>
                  {medecins.map((m) => (
                    <option key={m.id} value={m.id}>{m.nom}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="date">Date</label>
                <input id="date" className="input" name="date" type="date" value={form.date} onChange={handleChange} required />
              </div>
              <div className="field">
                <label htmlFor="heure">Heure</label>
                <input id="heure" className="input" name="heure" type="time" value={form.heure} onChange={handleChange} required />
              </div>
              <div className="field">
                <label htmlFor="motif">Motif</label>
                <input id="motif" className="input" name="motif" value={form.motif} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="statut">Statut</label>
                <select id="statut" className="select" name="statut" value={form.statut} onChange={handleChange}>
                  <option value="planifié">Planifié</option>
                  <option value="annulé">Annulé</option>
                  <option value="terminé">Terminé</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving || noPatients || noMedecins}>
                {saving ? 'Enregistrement…' : editId ? 'Enregistrer' : 'Ajouter'}
              </button>
              {editId ? (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Annuler</button>
              ) : null}
            </div>
          </form>
        </div>
      ) : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Médecin</th>
              <th>Date &amp; heure</th>
              <th>Motif</th>
              <th>Statut</th>
              {canEdit ? <th>Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {rdvs.length === 0 ? (
              <tr><td colSpan={canEdit ? 6 : 5} className="empty">Aucun rendez-vous.</td></tr>
            ) : (
              rdvs.map((r) => (
                <tr key={r.id}>
                  <td>{r.patient?.nom} {r.patient?.prenom}</td>
                  <td>{r.medecin?.nom}</td>
                  <td>{formatDateTimeFr(`${rdvDateStr(r)}T${(r.heure || '').slice(0, 5)}`)}</td>
                  <td>{r.motif || '—'}</td>
                  <td><span className="badge">{r.statut}</span></td>
                  {canEdit ? (
                    <td>
                      <div className="cell-actions">
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleEdit(r)}>Modifier</button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>Supprimer</button>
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

export default RendezVous;
