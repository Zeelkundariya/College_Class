import { create } from 'zustand';
import API from '../api/axios';

// Safely get user from localStorage on initialization
const getUserFromStorage = () => {
  try {
    const userString = localStorage.getItem('user');
    return userString ? JSON.parse(userString) : null;
  } catch (error) {
    console.error('Failed to parse user from local storage', error);
    return null;
  }
};

const useAuthStore = create((set) => ({
  user: getUserFromStorage(),
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await API.post('/auth/login', { email, password });
      const user = response.data.data;
      
      // Save full user payload (including JWT) to localStorage
      localStorage.setItem('user', JSON.stringify(user));
      
      set({ user, isLoading: false, error: null });
      return true; // Success
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error.message || 'Login failed' 
      });
      return false; // Failure
    }
  },

  signup: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await API.post('/auth/signup', { name, email, password });
      const user = response.data.data;
      
      localStorage.setItem('user', JSON.stringify(user));
      
      set({ user, isLoading: false, error: null });
      return true;
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error.message || 'Signup failed' 
      });
      return false;
    }
  },

  logout: () => {
    // Optionally hit the backend logout endpoint if we want to log the event or invalidate tokens server-side
    API.post('/auth/logout').catch(err => console.log('Backend logout non-critical error:', err));
    
    // Clear local state
    localStorage.removeItem('user');
    set({ user: null, error: null });
  },

  clearError: () => set({ error: null })
}));

export default useAuthStore;
