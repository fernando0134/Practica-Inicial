import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import TasksView from '../views/TasksView.vue';
import CategoriesView from '../views/CategoriesView.vue';
import UsersView from '../views/UsersView.vue';

const routes = [
  { path: '/', redirect: '/tasks' },
  { path: '/login', component: LoginView, meta: { guestOnly: true } },
  { path: '/register', component: RegisterView, meta: { guestOnly: true } },
  { path: '/tasks', component: TasksView, meta: { requiresAuth: true } },
  { path: '/categories', component: CategoriesView, meta: { requiresAuth: true } },
  { path: '/users', component: UsersView, meta: { requiresAuth: true, requiresAdmin: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const token = localStorage.getItem('token');
  const savedUser = localStorage.getItem('user');
  const user = savedUser ? JSON.parse(savedUser) : null;

  if (to.meta.requiresAuth && !token) {
    return '/login';
  }

  if (to.meta.guestOnly && token) {
    return '/tasks';
  }

  if (to.meta.requiresAdmin && user?.role !== 'admin') {
    return '/tasks';
  }

  return true;
});

export default router;
