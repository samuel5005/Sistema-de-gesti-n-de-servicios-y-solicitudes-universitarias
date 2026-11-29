
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuthContext } from './stores/AuthContext';
import { ProveedorAvisos } from './components/Avisos';
import { Cargando } from './components/Cargando';
import { Login } from './pages/Login';
import { Registrar } from './pages/Registrar';
import { Dashboard } from './pages/Dashboard';
import { NuevaSolicitud } from './pages/NuevaSolicitud';
import { DetalleSolicitud } from './pages/DetalleSolicitud';
import { Reportes } from './pages/Reportes';
import { Admin } from './pages/Admin';
import './App.css';

function RutasProtegidas() {
  const { autenticado, cargando } = useAuthContext();

  if (cargando) {
    return <Cargando />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/registrar" element={<Registrar />} />
      <Route path="/dashboard" element={autenticado ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/solicitud/nueva" element={autenticado ? <NuevaSolicitud /> : <Navigate to="/login" />} />
      <Route path="/solicitud/:id" element={autenticado ? <DetalleSolicitud /> : <Navigate to="/login" />} />
      <Route path="/reportes" element={autenticado ? <Reportes /> : <Navigate to="/login" />} />
      <Route path="/admin" element={autenticado ? <Admin /> : <Navigate to="/login" />} />
      <Route path="/" element={autenticado ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ProveedorAvisos>
          <RutasProtegidas />
        </ProveedorAvisos>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
