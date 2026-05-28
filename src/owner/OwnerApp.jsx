import { Routes, Route, Navigate } from 'react-router-dom';
import OwnerLoginPage from './pages/OwnerLoginPage';
import OwnerDashboard from './pages/OwnerDashboard';
import { getOwnerSession } from '../services/ownerService';

function OwnerApp() {
  const session = getOwnerSession();

  return (
    <div className="app">
      <main>
        <Routes>
          <Route path="/" element={<OwnerLoginPage />} />
          <Route
            path="/dashboard"
            element={session.token ? <OwnerDashboard /> : <Navigate to="/" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default OwnerApp;
