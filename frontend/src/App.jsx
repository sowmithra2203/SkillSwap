import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Requests from './pages/Requests';
import Navbar from './components/Navbar';

function PrivateRoute(props) {
  var auth = useAuth();
  if (auth.loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8f9fc' }}>
        <p style={{ color: '#94a3b8', fontFamily: 'sans-serif' }}>Loading...</p>
      </div>
    );
  }
  if (!auth.user) {
    return <Navigate to="/login" replace={true} />;
  }
  return props.children;
}

function AppRoutes() {
  var auth = useAuth();
  if (auth.loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8f9fc' }}>
        <p style={{ color: '#94a3b8', fontFamily: 'sans-serif' }}>Loading...</p>
      </div>
    );
  }
  return (
    <div>
      {auth.user ? <Navbar /> : null}
      <Routes>
        <Route path="/login" element={auth.user ? <Navigate to="/dashboard" replace={true} /> : <Login />} />
        <Route path="/register" element={auth.user ? <Navigate to="/dashboard" replace={true} /> : <Register />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/requests" element={<PrivateRoute><Requests /></PrivateRoute>} />
        <Route path="*" element={<Navigate to={auth.user ? "/dashboard" : "/login"} replace={true} />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}