import React, { useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Login from '../components/Ui/Login.jsx'
import Admin from '../components/Ui/Admin.jsx'

const Routers = () => {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(localStorage.getItem('token')));
  const handleLoginSuccess = useCallback(() => {
    setIsAuthenticated(true);
  }, []);

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
  }, []);

  useEffect(() => {
    setIsAuthenticated(Boolean(localStorage.getItem('token')));
  }, [location.pathname]);

  return (
    <Routes>
      <Route
        path='/'
        element={
          isAuthenticated
            ? <Navigate to='/admin/product' replace />
            : <Login onLoginSuccess={handleLoginSuccess} />
        }
      />
      <Route
        path='/admin'
        element={
          isAuthenticated
            ? <Navigate to='/admin/product' replace />
            : <Navigate to='/' replace />
        }
      />
      <Route
        path='/admin/:tab'
        element={
          isAuthenticated
            ? <Admin onLogout={handleLogout} />
            : <Navigate to='/' replace />
        }
      />
      <Route
        path='*'
        element={<Navigate to={isAuthenticated ? '/admin/product' : '/'} replace />}
      />
    </Routes>
  )
}

export default Routers
