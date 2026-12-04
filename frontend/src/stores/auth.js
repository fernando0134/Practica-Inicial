import { reactive, computed } from 'vue';

const savedUser = localStorage.getItem('user');

const state = reactive({
  token: localStorage.getItem('token') || null,
  user: savedUser ? JSON.parse(savedUser) : null,
});

export function useAuth() {
  const isAuthenticated = computed(() => Boolean(state.token));
  const isAdmin = computed(() => state.user?.role === 'admin');

  function setAuth(token, user) {
    state.token = token;
    state.user = user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }

  function logout() {
    state.token = null;
    state.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  return {
    state,
    isAuthenticated,
    isAdmin,
    setAuth,
    logout,
  };
}
