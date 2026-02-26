import React, { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Login from '../components/Ui/Login.jsx'
import Admin from '../components/Ui/Admin.jsx'

const Routers = () => {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(localStorage.getItem('token')));

  useEffect(() => {
    setIsAuthenticated(Boolean(localStorage.getItem('token')));
  }, [location.pathname]);

  return (
    <Routes>
      <Route
        path='/'
        element={
          isAuthenticated
            ? <Navigate to='/admin' replace />
            : <Login onLoginSuccess={() => setIsAuthenticated(true)} />
        }
      />
      <Route
        path='/admin'
        element={
          isAuthenticated
            ? <Admin onLogout={() => setIsAuthenticated(false)} />
            : <Navigate to='/' replace />
        }
      />
      <Route
        path='*'
        element={<Navigate to={isAuthenticated ? '/admin' : '/'} replace />}
      />
    </Routes>
  )
}

export default Routers
