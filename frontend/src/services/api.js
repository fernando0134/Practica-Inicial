import axios from 'axios';

function createClient(baseURL) {
  const client = axios.create({ baseURL });

  // Inicio de sesion con token de autenticacion
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // cierre de sesion si el token expira o es invalido
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      return Promise.reject(error);
    }
  );

  return client;
}

//Conexion a la api de node.js
export const nodeApi = createClient(
  import.meta.env.VITE_NODE_API_URL || 'http://localhost:3000/api'
);

//Conexion a la api de laravel
export const laravelApi = createClient(
  import.meta.env.VITE_LARAVEL_API_URL || 'http://localhost:8000/api'
);
