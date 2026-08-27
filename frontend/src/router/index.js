import { createRouter, createWebHistory } from 'vue-router';
import Login from '../views/Login.vue';
import Registro from '../views/Registro.vue';
import Dashboard from '../views/Dashboard.vue';
import Usuarios from '../views/Usuarios.vue';
import ResetPassword from '../views/ResetPassword.vue';
import { getSession } from '../services/auth.js';

const routes = [
  {
    path: '/',
    redirect: () => {
      const user = getSession();
      return user ? '/dashboard' : '/login';
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/registro',
    name: 'Registro',
    component: Registro
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: ResetPassword
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/usuarios',
    name: 'Usuarios',
    component: Usuarios,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Guardas de Navegación
router.beforeEach((to, from, next) => {
  const user = getSession();

  if (to.meta.requiresAuth && !user) {
    next('/login');
    return;
  }

  if (to.meta.requiresAdmin && (!user || user.role !== 'administrador')) {
    next('/dashboard');
    return;
  }

  if ((to.path === '/login' || to.path === '/registro') && user) {
    next('/dashboard');
    return;
  }

  next();
});

export default router;
