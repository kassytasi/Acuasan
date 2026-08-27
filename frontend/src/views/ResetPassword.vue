<template>
  <div class="auth-wrapper">
    <div class="bg-glow glow-blue"></div>
    <div class="bg-glow glow-green"></div>

    <div class="glass-panel auth-card" style="max-width: 480px;">
      <!-- Encabezado Institucional -->
      <div style="text-align: center; margin-bottom: 20px;">
        <svg width="260" height="70" viewBox="0 0 460 120" fill="none" style="margin: 0 auto; max-width: 100%;">
          <defs>
            <linearGradient id="rpWG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#00C4FF"></stop>
              <stop offset="50%" stop-color="#0266B3"></stop>
              <stop offset="100%" stop-color="#003B73"></stop>
            </linearGradient>
            <linearGradient id="rpLG" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#059669"></stop>
              <stop offset="50%" stop-color="#10B981"></stop>
              <stop offset="100%" stop-color="#34D399"></stop>
            </linearGradient>
          </defs>
          <g transform="translate(15,10)">
            <circle cx="50" cy="50" r="45" fill="#0266B3" opacity="0.08"></circle>
            <path d="M50,8 C50,8 20,48 20,70 C20,86.5 33.5,100 50,100 C66.5,100 80,86.5 80,70 C80,48 50,8 50,8Z" fill="url(#rpWG)"></path>
            <path d="M50,18 C50,18 28,52 28,70 C28,82 38,92 50,92 C42,88 36,78 36,68 C36,52 50,30 50,18Z" fill="#FFF" opacity="0.38"></path>
            <path d="M38,62 C45,50 65,48 76,58 C85,67 78,85 64,92 C56,86 48,76 38,62Z" fill="url(#rpLG)"></path>
            <circle cx="42" cy="40" r="3.5" fill="#FFF" opacity="0.85"></circle>
          </g>
          <text x="130" y="52" font-family="Outfit,sans-serif" font-weight="900" font-size="46" fill="#0266B3">ACUASAN</text>
          <text x="368" y="36" font-family="Outfit,sans-serif" font-weight="800" font-size="16" fill="#10B981">E.S.P.</text>
          <text x="132" y="78" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="16" fill="#64748B" letter-spacing="2">SAN GIL • SANTANDER</text>
          <text x="132" y="98" font-family="Plus Jakarta Sans,sans-serif" font-weight="700" font-size="13.5" fill="#0EA5E9">ACUEDUCTO • ALCANTARILLADO • ASEO</text>
        </svg>

        <h2 style="color: var(--color-primary); font-size: 1.35rem; margin-top: 10px;">
          Restablecer Contraseña
        </h2>
        <p style="color: #64748b; font-size: 0.85rem; margin-top: 4px;">
          Ingresa tu nueva contraseña para actualizar el acceso a tu cuenta
        </p>
      </div>

      <!-- Formulario de Cambio de Clave -->
      <form @submit.prevent="handleReset">
        <div class="form-group">
          <label class="form-label" for="reset-email">Correo Electrónico o Usuario Registrado</label>
          <input
            type="text"
            id="reset-email"
            v-model="form.email"
            class="form-control"
            placeholder="ej: nathaa1023@gmail.com o admin@acuasan.com"
            required
          >
        </div>

        <div class="form-group">
          <label class="form-label" for="reset-new-password">Nueva Contraseña</label>
          <div style="position: relative;">
            <input
              :type="showPassword ? 'text' : 'password'"
              id="reset-new-password"
              v-model="form.newPassword"
              class="form-control"
              placeholder="••••••••"
              required
              minlength="3"
            >
            <button
              type="button"
              @click="showPassword = !showPassword"
              style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #64748b;"
            >
              {{ showPassword ? '👁️‍🗨️' : '👁️' }}
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="reset-confirm-password">Confirmar Nueva Contraseña</label>
          <input
            type="password"
            id="reset-confirm-password"
            v-model="form.confirmPassword"
            class="form-control"
            placeholder="••••••••"
            required
          >
        </div>

        <div v-if="passwordMismatch" style="color: #ef4444; font-size: 0.8rem; margin-bottom: 12px;">
          ⚠️ Las contraseñas no coinciden.
        </div>

        <button
          type="submit"
          class="btn btn-primary btn-block"
          style="padding: 14px; margin-top: 8px;"
          :disabled="isSubmitting || passwordMismatch"
        >
          <span v-if="isSubmitting">Guardando nueva contraseña...</span>
          <span v-else>Guardar Contraseña e Ingresar →</span>
        </button>
      </form>

      <!-- Enlace para volver al login -->
      <div style="text-align: center; margin-top: 20px; font-size: 0.85rem;">
        <router-link to="/login" style="color: var(--color-primary); font-weight: 700;">
          ← Volver a Iniciar Sesión
        </router-link>
      </div>

      <!-- Toggle Modo Oscuro -->
      <div style="text-align: center; margin-top: 16px;">
        <button type="button" @click="handleToggleTheme" class="btn btn-outline btn-sm">🌓 Cambiar Tema</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { apiDirectResetPassword, showToast, toggleTheme } from '../services/auth.js';

const route = useRoute();
const router = useRouter();

const form = reactive({
  email: '',
  newPassword: '',
  confirmPassword: ''
});

const isSubmitting = ref(false);
const showPassword = ref(false);

onMounted(() => {
  const queryEmail = route.query.email;
  if (queryEmail) {
    form.email = decodeURIComponent(String(queryEmail)).trim();
  }
});

const passwordMismatch = computed(() => {
  return form.newPassword && form.confirmPassword && (form.newPassword !== form.confirmPassword);
});

const handleReset = async () => {
  if (passwordMismatch.value) {
    showToast('Las contraseñas no coinciden', 'error');
    return;
  }

  if (form.newPassword.length < 3) {
    showToast('La contraseña debe tener al menos 3 caracteres', 'warning');
    return;
  }

  isSubmitting.value = true;
  try {
    const res = await apiDirectResetPassword(form.email.trim(), form.newPassword.trim());
    if (res.success) {
      showToast('¡Contraseña actualizada con éxito! Ya puedes iniciar sesión.');
      setTimeout(() => {
        router.push('/login');
      }, 1000);
    } else {
      showToast(res.error || 'Error al restablecer la contraseña', 'error');
    }
  } catch (err) {
    showToast('Error de conexión con el servidor', 'error');
  } finally {
    isSubmitting.value = false;
  }
};

const handleToggleTheme = () => {
  toggleTheme();
};
</script>
