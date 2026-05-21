import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/Spinner';

const DossierMedical = () => {
  const { patientId } = useParams();
  const [dossier, setDossier] = useState(null);
  const [patientLabel, setPatientLabel] = useState('');
  const [form, setForm] = useState({ allergies: '', antecedents: '', notes: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    setLoading(true);
    try {
      const [dRes, pRes] = await Promise.all([
        api.get(`/dossiers/${patientId}`),
        api.get(`/patients/${patientId}`),
      ]);
      setDossier(dRes.data);
      const p = pRes.data;
      setPatientLabel(`${p.nom} ${p.prenom}`);
      setForm({
        allergies: dRes.data.allergies || '',
        antecedents: dRes.data.antecedents || '',
        notes: dRes.data.notes || '',
      });
    } catch {
      setError('Impossible de charger le dossier (droits ou patient inexistant).');
      setDossier(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [patientId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.put(`/dossiers/${patientId}`, form);
      await load();
    } catch {
      setError('Enregistrement refusé.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Spinner label="Chargement du dossier médical…" />;
  }

  if (!dossier) {
    return (
      <div className="page">
        <h2>Dossier médical</h2>
        {error ? <div className="alert alert-error">{error}</div> : null}
        <p><Link to="/patients">Retour aux patients</Link></p>
      </div>
    );
  }

  return (
    <div className="page">
      <p className="page__intro">
        <Link to="/patients">← Patients</Link>
      </p>
      <h2>Dossier médical — {patientLabel}</h2>
      <p className="page__intro">
        Consultation et mise à jour (CDC F5). Le dossier n’est pas supprimable depuis l’application.
      </p>

      {error ? <div className="alert alert-error" role="alert">{error}</div> : null}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="field" style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="allergies">Allergies</label>
            <textarea id="allergies" className="input" rows={3} value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
          </div>
          <div className="field" style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="antecedents">Antécédents</label>
            <textarea id="antecedents" className="input" rows={3} value={form.antecedents} onChange={(e) => setForm({ ...form, antecedents: e.target.value })} />
          </div>
          <div className="field" style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="notes">Notes</label>
            <textarea id="notes" className="input" rows={5} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DossierMedical;
