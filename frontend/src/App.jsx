import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';
import { AuthContext } from './context/AuthContext';

function App() {
  const { token, masterKey } = useContext(AuthContext);

  // Users must have both a generic JWT to talk to the backend, 
  // and the derived masterKey in-memory to decrypt their vault.
  const isFullyAuthenticated = token && masterKey;

  return (
    <Router>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
        <Routes>
          <Route path="/" element={isFullyAuthenticated ? <Navigate to="/dashboard" /> : <AuthForm />} />
          <Route path="/dashboard" element={isFullyAuthenticated ? <Dashboard /> : <Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
