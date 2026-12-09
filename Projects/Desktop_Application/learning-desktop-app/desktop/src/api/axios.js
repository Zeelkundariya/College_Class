import axios from 'axios';

// Base API instance
const API = axios.create({
  baseURL: 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token
API.interceptors.request.use(
  (config) => {
    // In our Electron app, we securely store the JWT in localStorage 
    // since the renderer process is isolated from the main process filesystem.
    const userString = localStorage.getItem('user');
    
    if (userString) {
      try {
        const user = JSON.parse(userString);
        if (user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch (error) {
        console.error('Error parsing user data from localStorage', error);
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Global Error Handling
API.interceptors.response.use(
  (response) => {
    // Standard successful response
    return response;
  },
  (error) => {
    // Catch 401 Unauthorized errors (Token expired or invalid)
    if (error.response && error.response.status === 401) {
      console.warn('Unauthorized access detected. Clearing session.');
      localStorage.removeItem('user');
      
      // We don't use React Router's 'useNavigate' here since this is outside a React component.
      // Instead, we force a hard window reload/redirect to the login page via hash routing.
      if (window.location.hash !== '#/login') {
        window.location.hash = '#/login';
      }
    }
    
    // Format error message to be cleaner for the frontend UI
    const errorMessage = 
      error.response?.data?.error?.message || 
      error.message || 
      'An unexpected error occurred';
      
    return Promise.reject(new Error(errorMessage));
  }
);

export default API;
