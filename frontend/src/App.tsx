import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuthContext } from './stores/AuthContext';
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

  console.log('Estado Auth:', { autenticado, cargando });

  if (cargando) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <p>⏳ Cargando...</p>
      </div>
    );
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
        <RutasProtegidas />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
