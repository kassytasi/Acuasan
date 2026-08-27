<template>
  <div class="auth-wrapper">
    <div class="glass-panel auth-card">
      <!-- Logo Institucional -->
      <div style="text-align: center; margin-bottom: 20px;">
        <svg width="280" height="75" viewBox="0 0 460 120" fill="none" style="margin: 0 auto; max-width: 100%;">
          <defs>
            <linearGradient id="lWG" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#00C4FF"></stop>
              <stop offset="50%" stop-color="#0266B3"></stop>
              <stop offset="100%" stop-color="#003B73"></stop>
            </linearGradient>
            <linearGradient id="lLG" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#059669"></stop>
              <stop offset="50%" stop-color="#10B981"></stop>
              <stop offset="100%" stop-color="#34D399"></stop>
            </linearGradient>
          </defs>
          <g transform="translate(15,10)">
            <circle cx="50" cy="50" r="45" fill="#0266B3" opacity="0.08"></circle>
            <path d="M50,8 C50,8 20,48 20,70 C20,86.5 33.5,100 50,100 C66.5,100 80,86.5 80,70 C80,48 50,8 50,8Z" fill="url(#lWG)"></path>
            <path d="M50,18 C50,18 28,52 28,70 C28,82 38,92 50,92 C42,88 36,78 36,68 C36,52 50,30 50,18Z" fill="#FFF" opacity="0.38"></path>
            <path d="M38,62 C45,50 65,48 76,58 C85,67 78,85 64,92 C56,86 48,76 38,62Z" fill="url(#lLG)"></path>
            <circle cx="42" cy="40" r="3.5" fill="#FFF" opacity="0.85"></circle>
          </g>
          <text x="130" y="52" font-family="Outfit,sans-serif" font-weight="900" font-size="46" fill="#0266B3">ACUASAN</text>
          <text x="368" y="36" font-family="Outfit,sans-serif" font-weight="800" font-size="16" fill="#10B981">E.S.P.</text>
          <text x="132" y="78" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="16" fill="#64748B" letter-spacing="2">SAN GIL • SANTANDER</text>
          <text x="132" y="98" font-family="Plus Jakarta Sans,sans-serif" font-weight="700" font-size="13.5" fill="#0EA5E9">ACUEDUCTO • ALCANTARILLADO • ASEO</text>
        </svg>
        <h2 style="color: var(--color-primary); font-size: 1.3rem; margin-top: 8px;">Portal de Archivo Digital</h2>
        <p style="color: #64748b; font-size: 0.85rem; margin-top: 4px;">Ingreso Seguro de Funcionarios</p>
      </div>

      <!-- Badges Informativos -->
      <div style="display: flex; justify-content: center; gap: 8px; margin-bottom: 20px; flex-wrap: wrap;">
        <span class="badge badge-primary">Convenio SENA</span>
        <span class="badge badge-secondary">Vigencias 2025+</span>
        <span class="badge badge-dark">San Gil · Santander</span>
      </div>

      <!-- Formulario de Inicio de Sesión -->
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label class="form-label" for="login-identifier">Correo Electrónico o Usuario</label>
          <input
            type="text"
            id="login-identifier"
            v-model="form.username"
            class="form-control"
            placeholder="ej: admin@acuasan.com, nathaa1023@gmail.com"
            required
            autofocus
          >
        </div>

        <div class="form-group">
          <label class="form-label" for="login-password">Contraseña de Seguridad</label>
          <div style="position: relative;">
            <input
              :type="showPassword ? 'text' : 'password'"
              id="login-password"
              v-model="form.password"
              class="form-control"
              placeholder="••••••••"
              required
            >
            <button
              type="button"
              @click="showPassword = !showPassword"
              style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #64748b; font-size: 0.9rem;"
            >
              {{ showPassword ? '👁️‍🗨️' : '👁️' }}
            </button>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; font-size: 0.82rem;">
          <label style="display: flex; align-items: center; gap: 6px; cursor: pointer; color: #64748b;">
            <input type="checkbox" v-model="form.remember"> Recordar sesión
          </label>
          <a href="#" @click.prevent="openForgotModal" style="color: var(--color-primary); font-weight: 700;">¿Olvidó clave?</a>
        </div>

        <button
          type="submit"
          class="btn btn-primary btn-block"
          style="padding: 14px;"
          :disabled="isLoggingIn"
        >
          <span v-if="isLoggingIn">Verificando credenciales...</span>
          <span v-else>Ingresar al Sistema →</span>
        </button>
      </form>

      <!-- Botón para Registrar Nuevo Usuario -->
      <div style="text-align: center; margin-top: 24px; padding-top: 16px; border-top: 1px dashed rgba(2, 102, 179, 0.2);">
        <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 8px;">¿Eres nuevo funcionario en ACUASAN?</p>
        <router-link to="/registro" class="btn btn-secondary btn-block">
          + Crear / Registrar Nuevo Usuario
        </router-link>
      </div>

      <!-- Toggle Modo Oscuro -->
      <div style="text-align: center; margin-top: 20px;">
        <button type="button" @click="handleToggleTheme" class="btn btn-outline btn-sm">🌓 Cambiar Tema</button>
      </div>
    </div>

    <!-- Modal Cambio Directo de Contraseña en el Mismo Sistema -->
    <div class="modal-overlay" :class="{ active: forgotModalOpen }">
      <div class="modal-content" style="max-width: 480px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
          <h3 style="color: var(--color-primary); margin: 0; font-size: 1.25rem;">Restablecer Contraseña</h3>
          <button type="button" @click="forgotModalOpen = false" class="btn btn-outline btn-sm" style="padding: 4px 8px;">✕</button>
        </div>

        <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 16px;">
          Ingresa tu correo o usuario y define tu nueva contraseña para actualizar el acceso a tu cuenta.
        </p>

        <form @submit.prevent="submitDirectReset">
          <div class="form-group">
            <label class="form-label" for="reset-user-email">Correo Electrónico o Usuario Registrado</label>
            <input
              type="text"
              id="reset-user-email"
              v-model="resetForm.identifier"
              class="form-control"
              placeholder="ej: nathaa1023@gmail.com o admin@acuasan.com"
              required
              autofocus
            >
          </div>

          <div class="form-group">
            <label class="form-label" for="reset-pass-new">Nueva Contraseña</label>
            <div style="position: relative;">
              <input
                :type="showResetPass ? 'text' : 'password'"
                id="reset-pass-new"
                v-model="resetForm.newPassword"
                class="form-control"
                placeholder="Ingresa al menos 3 caracteres"
                required
                minlength="3"
              >
              <button
                type="button"
                @click="showResetPass = !showResetPass"
                style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #64748b;"
              >
                {{ showResetPass ? '👁️‍🗨️' : '👁️' }}
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="reset-pass-confirm">Confirmar Nueva Contraseña</label>
            <input
              type="password"
              id="reset-pass-confirm"
              v-model="resetForm.confirmPassword"
              class="form-control"
              placeholder="••••••••"
              required
            >
          </div>

          <div v-if="resetMismatch" style="color: #ef4444; font-size: 0.8rem; margin-bottom: 12px;">
            ⚠️ Las contraseñas no coinciden.
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button type="button" @click="forgotModalOpen = false" class="btn btn-outline">Cancelar</button>
            <button
              type="submit"
              class="btn btn-primary"
              :disabled="isResetting || resetMismatch"
            >
              <span v-if="isResetting">Actualizando acceso...</span>
              <span v-else>Guardar Contraseña e Ingresar →</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { apiLogin, apiDirectResetPassword, saveSession, showToast, toggleTheme } from '../services/auth.js';

const router = useRouter();

const form = reactive({
  username: '',
  password: '',
  remember: true
});

const isLoggingIn = ref(false);
const showPassword = ref(false);

const forgotModalOpen = ref(false);
const isResetting = ref(false);
const showResetPass = ref(false);

const resetForm = reactive({
  identifier: '',
  newPassword: '',
  confirmPassword: ''
});

const resetMismatch = computed(() => {
  return resetForm.newPassword && resetForm.confirmPassword && (resetForm.newPassword !== resetForm.confirmPassword);
});

const handleLogin = async () => {
  const u = form.username.trim();
  const p = form.password.trim();
  if (!u || !p) return;

  isLoggingIn.value = true;
  try {
    const result = await apiLogin(u, p);
    if (result.success) {
      saveSession(result.user);
      showToast(`¡Bienvenido al Portal, ${result.user.name}!`);
      router.push('/dashboard');
    } else {
      showToast(result.error || 'Credenciales inválidas', 'error');
    }
  } catch (err) {
    showToast('Error de conexión con el servidor', 'error');
  } finally {
    isLoggingIn.value = false;
  }
};

const openForgotModal = () => {
  resetForm.identifier = form.username || '';
  resetForm.newPassword = '';
  resetForm.confirmPassword = '';
  forgotModalOpen.value = true;
};

const submitDirectReset = async () => {
  if (resetMismatch.value) {
    showToast('Las contraseñas no coinciden', 'error');
    return;
  }

  if (resetForm.newPassword.length < 3) {
    showToast('La contraseña debe tener al menos 3 caracteres', 'warning');
    return;
  }

  isResetting.value = true;
  try {
    const res = await apiDirectResetPassword(resetForm.identifier.trim(), resetForm.newPassword.trim());
    if (res.success) {
      showToast('¡Contraseña actualizada con éxito! Ya puedes ingresar.');
      form.username = res.email || resetForm.identifier.trim();
      form.password = resetForm.newPassword;
      forgotModalOpen.value = false;
    } else {
      showToast(res.error || 'Usuario o correo no encontrado', 'error');
    }
  } catch (err) {
    showToast('Error al actualizar contraseña', 'error');
  } finally {
    isResetting.value = false;
  }
};

const handleToggleTheme = () => {
  toggleTheme();
};
</script>
