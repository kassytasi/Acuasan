<template>
  <div class="auth-wrapper">
    <div class="glass-panel auth-card" style="max-width: 500px;">
      <!-- Encabezado -->
      <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="color: var(--color-primary); font-size: 1.4rem;">Registrar Nuevo Funcionario</h2>
        <p style="color: #64748b; font-size: 0.85rem; margin-top: 4px;">
          Registro oficial de funcionarios para el Portal de Archivo Digital
        </p>
      </div>

      <!-- Formulario de Registro con Vue 3 -->
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label" for="reg-name">Nombre Completo</label>
          <input
            type="text"
            id="reg-name"
            v-model="form.name"
            class="form-control"
            placeholder="Ej: Nathalia Rueda"
            required
            autofocus
          >
        </div>

        <div class="form-group">
          <label class="form-label" for="reg-username">Usuario / Cédula</label>
          <input
            type="text"
            id="reg-username"
            v-model="form.username"
            class="form-control"
            placeholder="Ej: nathalia"
            required
          >
        </div>

        <div class="form-group">
          <label class="form-label" for="reg-email">Correo Institucional / Personal</label>
          <input
            type="email"
            id="reg-email"
            v-model="form.email"
            class="form-control"
            placeholder="correo@acuasan.com"
            required
          >
        </div>

        <div class="form-group">
          <label class="form-label" for="reg-role">Cargo / Rol en el Sistema</label>
          <select id="reg-role" v-model="form.role" class="form-control" required>
            <option value="funcionario">Funcionario / Consulta</option>
            <option value="secretaria">Secretaría / Archivo</option>
            <option value="administrador">Administrador General</option>
          </select>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
          <div class="form-group">
            <label class="form-label" for="reg-password">Contraseña</label>
            <input
              type="password"
              id="reg-password"
              v-model="form.password"
              class="form-control"
              placeholder="••••••••"
              required
            >
          </div>

          <div class="form-group">
            <label class="form-label" for="reg-confirm">Confirmar Clave</label>
            <input
              type="password"
              id="reg-confirm"
              v-model="form.confirmPassword"
              class="form-control"
              placeholder="••••••••"
              required
            >
          </div>
        </div>

        <div v-if="passwordMismatch" style="color: #ef4444; font-size: 0.8rem; margin-bottom: 12px;">
          ⚠️ Las contraseñas no coinciden.
        </div>

        <button
          type="submit"
          class="btn btn-secondary btn-block"
          style="padding: 14px; margin-top: 8px;"
          :disabled="isSubmitting || passwordMismatch"
        >
          <span v-if="isSubmitting">Registrando funcionario...</span>
          <span v-else>Crear Cuenta de Funcionario</span>
        </button>
      </form>

      <!-- Enlace a Login -->
      <div style="text-align: center; margin-top: 20px; font-size: 0.85rem;">
        <span style="color: #64748b;">¿Ya tienes una cuenta registrada?</span>
        <router-link to="/login" style="color: var(--color-primary); font-weight: 700; margin-left: 6px;">Iniciar Sesión</router-link>
      </div>

      <!-- Toggle Modo Oscuro -->
      <div style="text-align: center; margin-top: 16px;">
        <button type="button" @click="handleToggleTheme" class="btn btn-outline btn-sm">🌓 Cambiar Tema</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { apiRegister, showToast, toggleTheme } from '../services/auth.js';

const router = useRouter();

const form = reactive({
  name: '',
  username: '',
  email: '',
  role: 'funcionario',
  password: '',
  confirmPassword: ''
});

const isSubmitting = ref(false);

const passwordMismatch = computed(() => {
  return form.password && form.confirmPassword && (form.password !== form.confirmPassword);
});

const handleSubmit = async () => {
  if (passwordMismatch.value) {
    showToast('Las contraseñas no coinciden', 'error');
    return;
  }

  if (form.password.length < 3) {
    showToast('La contraseña debe tener al menos 3 caracteres', 'warning');
    return;
  }

  isSubmitting.value = true;
  try {
    const res = await apiRegister({
      name: form.name.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      role: form.role,
      password: form.password.trim()
    });

    if (res.success) {
      showToast(`¡Usuario @${form.username} registrado con éxito!`);
      setTimeout(() => {
        router.push('/login');
      }, 1000);
    } else {
      showToast(res.error || 'Error al crear usuario', 'error');
    }
  } catch (err) {
    showToast('Error conectando con el servidor', 'error');
  } finally {
    isSubmitting.value = false;
  }
};

const handleToggleTheme = () => {
  toggleTheme();
};
</script>
