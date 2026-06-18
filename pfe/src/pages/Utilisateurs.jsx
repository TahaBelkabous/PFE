import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';

const ROLES = [
  { value: 'admin', label: 'Administrateur' },
  { value: 'secretaire', label: 'Secrétaire' },
  { value: 'medecin', label: 'Médecin' },
];

const emptyForm = { name: '', email: '', password: '', role: 'secretaire' };

const Utilisateurs = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setError('');
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch {
      setError('Impossible de charger les utilisateurs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  const handleEdit = (u) => {
    setForm({ name: u.name, email: u.email, password: '', role: u.role });
    setEditId(u.id);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editId) {
        const payload = { name: form.name, email: form.email, role: form.role };
        if (form.password.trim()) {
          payload.password = form.password;
        }
        await api.put(`/users/${editId}`, payload);
      } else {
        await api.post('/users', form);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || (editId ? 'Modification impossible.' : 'Création impossible.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    setError('');
    try {
      await api.delete(`/users/${id}`);
      if (editId === id) resetForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  if (loading) {
    return <Spinner label="Chargement…" />;
  }

  return (
    <div className="page">
      <h2>Utilisateurs</h2>

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}

      <div className="card">
        <h3 className="card__title">{editId ? 'Modifier l’utilisateur' : 'Nouvel utilisateur'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid form-grid--wide">
            <div className="field">
              <label htmlFor="name">Nom</label>
              <input id="name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="password">{editId ? 'Nouveau mot de passe' : 'Mot de passe'}</label>
              <input
                id="password"
                className="input"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={!editId}
                minLength={editId ? undefined : 8}
                placeholder={editId ? 'Laisser vide pour ne pas changer' : ''}
              />
            </div>
            <div className="field">
              <label htmlFor="role">Rôle</label>
              <select id="role" className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Enregistrement…' : editId ? 'Enregistrer' : 'Créer'}
            </button>
            {editId ? (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>Annuler</button>
            ) : null}
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={4} className="empty">Aucun utilisateur.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}{u.id === currentUser?.id ? ' (vous)' : ''}</td>
                  <td>{u.email}</td>
                  <td><span className="badge">{u.role}</span></td>
                  <td>
                    <div className="cell-actions">
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleEdit(u)}>Modifier</button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(u.id)}
                        disabled={u.id === currentUser?.id}
                      >
                        Supprimer
                      </button>
                    </div>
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

export default Utilisateurs;
