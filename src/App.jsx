import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PartnerAuthPage from './pages/PartnerAuthPage';
import PartnerHomePage from './pages/PartnerHomePage';

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PartnerAuthPage />} />
          <Route path="/partner" element={<Protected><PartnerHomePage /></Protected>} />
          <Route path="*" element={<Navigate to="/partner" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

