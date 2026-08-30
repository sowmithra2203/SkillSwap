import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

var AuthContext = createContext(null);

export function AuthProvider(props) {
  var userState = useState(null);
  var user = userState[0];
  var setUser = userState[1];

  var loadingState = useState(true);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  useEffect(function() {
    var token = localStorage.getItem('token');
    var stored = localStorage.getItem('user');
    if (token && stored) {
      try {
        setUser(JSON.parse(stored));
      } catch(e) {
        localStorage.clear();
      }
    }
    setLoading(false);
  }, []);

  function login(email, password) {
    return API.post('/auth/login', { email: email, password: password })
      .then(function(res) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return res.data;
      });
  }

  function register(name, email, password) {
    return API.post('/auth/register', { name: name, email: email, password: password })
      .then(function(res) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user);
        return res.data;
      });
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user: user, login: login, register: register, logout: logout, loading: loading }}>
      {props.children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}