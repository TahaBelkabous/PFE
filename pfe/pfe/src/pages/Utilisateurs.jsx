import { useEffect, useState } from 'react';
import api from '../api/axios';
import Spinner from '../components/Spinner';

const ROLES = [
  { value: 'admin', label: 'Administrateur' },
  { value: 'secretaire', label: 'Secrétaire' },
  { value: 'medecin', label: 'Médecin' },
];

const Utilisateurs = () => {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'secretaire' });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/users', form);
      setForm({ name: '', email: '', password: '', role: 'secretaire' });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Création impossible.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    setError('');
    try {
      await api.delete(`/users/${id}`);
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
      <p className="page__intro">Gestion des comptes et des rôles — réservé à l’administrateur (CDC F8).</p>

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}

      <div className="card">
        <h3 className="card__title">Nouvel utilisateur</h3>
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
              <label htmlFor="password">Mot de passe</label>
              <input id="password" className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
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
            <button type="submit" className="btn btn-primary" disabled={saving}>Créer</button>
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
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td><span className="badge">{u.role}</span></td>
                <td>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Utilisateurs;
