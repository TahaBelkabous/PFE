import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { canManageMedecinProfiles } from '../utils/roles';

const Medecins = () => {
  const { user } = useAuth();
  const role = user?.role;
  const [medecins, setMedecins] = useState([]);
  const [usersMed, setUsersMed] = useState([]);
  const [form, setForm] = useState({ user_id: '', nom: '', specialite: '', tel: '', horaires: '' });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canEdit = canManageMedecinProfiles(role);

  const load = async () => {
    setError('');
    try {
      const [mRes, uRes] = await Promise.all([
        api.get('/medecins'),
        canEdit ? api.get('/users', { params: { role: 'medecin' } }) : Promise.resolve({ data: [] }),
      ]);
      setMedecins(mRes.data);
      setUsersMed(uRes.data || []);
    } catch {
      setError('Impossible de charger les médecins.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [canEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === 'user_id' ? value : value }));
  };

  const resetForm = () => {
    setForm({ user_id: '', nom: '', specialite: '', tel: '', horaires: '' });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      nom: form.nom,
      specialite: form.specialite || null,
      tel: form.tel || null,
      horaires: form.horaires || null,
      user_id: form.user_id ? Number(form.user_id) : null,
    };
    try {
      if (editId) {
        await api.put(`/medecins/${editId}`, payload);
      } else {
        await api.post('/medecins', payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l’enregistrement.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (m) => {
    setForm({
      user_id: m.user_id ? String(m.user_id) : '',
      nom: m.nom,
      specialite: m.specialite || '',
      tel: m.tel || '',
      horaires: m.horaires || '',
    });
    setEditId(m.id);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce médecin ?')) return;
    setError('');
    try {
      await api.delete(`/medecins/${id}`);
      await load();
    } catch {
      setError('Suppression impossible.');
    }
  };

  if (loading) {
    return <Spinner label="Chargement…" />;
  }

  const freeUsers = usersMed.filter((u) => !medecins.some((m) => m.user_id === u.id && m.id !== editId));

  return (
    <div className="page">
      <h2>Médecins</h2>
      <p className="page__intro">
        {canEdit
          ? 'Profils médecins (CDC F3) : nom, spécialité, téléphone, horaires, liaison compte utilisateur.'
          : 'Liste des médecins (réservé à l’admin pour la modification).'}
      </p>

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}

      {canEdit ? (
        <div className="card">
          <h3 className="card__title">{editId ? 'Modifier un médecin' : 'Nouveau médecin'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid form-grid--wide">
              <div className="field">
                <label htmlFor="user_id">Compte utilisateur (optionnel)</label>
                <select id="user_id" className="select" name="user_id" value={form.user_id} onChange={handleChange}>
                  <option value="">— Aucun —</option>
                  {freeUsers.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="nom">Nom affiché</label>
                <input id="nom" className="input" name="nom" value={form.nom} onChange={handleChange} required />
              </div>
              <div className="field">
                <label htmlFor="specialite">Spécialité</label>
                <input id="specialite" className="input" name="specialite" value={form.specialite} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="tel">Téléphone</label>
                <input id="tel" className="input" name="tel" value={form.tel} onChange={handleChange} />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="horaires">Horaires</label>
                <textarea id="horaires" className="input" name="horaires" rows={2} value={form.horaires} onChange={handleChange} />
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
      ) : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Spécialité</th>
              <th>Tél.</th>
              <th>Horaires</th>
              <th>Compte</th>
              {canEdit ? <th>Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {medecins.length === 0 ? (
              <tr><td colSpan={canEdit ? 6 : 5} className="empty">Aucun médecin.</td></tr>
            ) : (
              medecins.map((m) => (
                <tr key={m.id}>
                  <td>{m.nom}</td>
                  <td>{m.specialite || '—'}</td>
                  <td>{m.tel || '—'}</td>
                  <td style={{ maxWidth: '220px', whiteSpace: 'pre-wrap' }}>{m.horaires || '—'}</td>
                  <td>{m.user?.email || '—'}</td>
                  {canEdit ? (
                    <td>
                      <div className="cell-actions">
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleEdit(m)}>Modifier</button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)}>Supprimer</button>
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

export default Medecins;
