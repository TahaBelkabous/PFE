import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Spinner from './components/Spinner';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Medecins from './pages/Medecins';
import RendezVous from './pages/RendezVous';
import Factures from './pages/Factures';
import Planning from './pages/Planning';
import DossierMedical from './pages/DossierMedical';
import Utilisateurs from './pages/Utilisateurs';
import Navbar from './components/Navbar';
import { canManageUsers, canManageFacturation } from './utils/roles';
import AccessDenied from './components/AccessDenied';

const CatchAll = () => {
  const { token, bootstrapping } = useAuth();
  if (bootstrapping) {
    return <Spinner />;
  }
  return <Navigate to={token ? '/dashboard' : '/login'} replace />;
};

const AdminRoute = ({ children }) => {
  const { user, bootstrapping } = useAuth();
  if (bootstrapping) return <Spinner />;
  if (!canManageUsers(user?.role)) {
    return (
      <AccessDenied
        title="Utilisateurs"
        message="Seul l’administrateur peut gérer les comptes utilisateurs."
      />
    );
  }
  return children;
};

const FacturationRoute = ({ children }) => {
  const { user, bootstrapping } = useAuth();
  if (bootstrapping) return <Spinner />;
  if (!canManageFacturation(user?.role)) {
    return (
      <AccessDenied
        title="Factures"
        message="Seuls l’administrateur et la secrétaire peuvent accéder à la facturation."
      />
    );
  }
  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={(
            <PrivateRoute>
              <Navbar />
            </PrivateRoute>
          )}
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="patients" element={<Patients />} />
          <Route path="medecins" element={<Medecins />} />
          <Route path="rendez-vous" element={<RendezVous />} />
          <Route
            path="factures"
            element={(
              <FacturationRoute>
                <Factures />
              </FacturationRoute>
            )}
          />
          <Route path="planning" element={<Planning />} />
          <Route path="dossiers/:patientId" element={<DossierMedical />} />
          <Route
            path="utilisateurs"
            element={(
              <AdminRoute>
                <Utilisateurs />
              </AdminRoute>
            )}
          />
        </Route>

        <Route path="*" element={<CatchAll />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
