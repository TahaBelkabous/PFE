import { Fragment } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { canManageFacturation, canManageMedecinProfiles, canManageUsers } from '../utils/roles';

const Navbar = () => {
  const { user, logout } = useAuth();
  const role = user?.role;
  const navClass = ({ isActive }) => (isActive ? 'is-active' : undefined);

  const roleLabel = {
    admin: 'Admin',
    secretaire: 'Secrétaire',
    medecin: 'Médecin',
  }[role] || '';

  return (
    <>
      <header className="top-nav">
        <div className="top-nav__brand">
          <span className="top-nav__title">Clinique Gestion</span>
        
        </div>

        <nav className="top-nav__links" aria-label="Navigation principale">
          <NavLink to="/dashboard" className={navClass} end>Dashboard</NavLink>
          <NavLink to="/patients" className={navClass}>Patients</NavLink>
          {(canManageMedecinProfiles(role) || role === 'secretaire') && (
            <NavLink to="/medecins" className={navClass}>Médecins</NavLink>
          )}
          <NavLink to="/rendez-vous" className={navClass}>Rendez-vous</NavLink>
          {canManageFacturation(role) && (
            <NavLink to="/factures" className={navClass}>Factures</NavLink>
          )}
          <NavLink to="/planning" className={navClass}>Planning</NavLink>
          {canManageUsers(role) && (
            <NavLink to="/utilisateurs" className={navClass}>Utilisateurs</NavLink>
          )}
        </nav>

        <div className="top-nav__user">
          {user?.email && (
            <span className="user-chip" title={user.email}>
              {user.name}
              {roleLabel ? (
                <Fragment>
                  {' '}
                  <span style={{ opacity: 0.85 }}>({roleLabel})</span>
                </Fragment>
              ) : null}
            </span>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => logout()}>
            Déconnexion
          </button>
        </div>
      </header>

      <main className="main-outlet">
        <Outlet />
      </main>
    </>
  );
};

export default Navbar;
