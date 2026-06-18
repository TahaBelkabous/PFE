import { Link } from 'react-router-dom';

const AccessDenied = ({ title, message, backTo = '/dashboard', backLabel = 'Retour au tableau de bord' }) => (
  <div className="page">
    <h2>{title}</h2>
    <div className="access-denied card">
      <p className="access-denied__title">Accès refusé</p>
      <p className="access-denied__message">{message}</p>
      <Link to={backTo} className="btn btn-primary">{backLabel}</Link>
    </div>
  </div>
);

export default AccessDenied;
