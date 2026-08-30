import axios from 'axios';

var API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

API.interceptors.request.use(function(config) {
  var token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = 'Bearer ' + token;
  }
  return config;
});

export default API;