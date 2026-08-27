<template>
  <div>
    <div class="bg-glow glow-blue"></div>
    <div class="bg-glow glow-green"></div>

    <!-- Navbar -->
    <header class="navbar">
      <div style="display: flex; align-items: center; gap: 12px;">
        <router-link to="/dashboard" class="btn btn-outline btn-sm">← Volver al Dashboard</router-link>
        <h2 style="color: var(--color-primary); font-size: 1.2rem; margin: 0;">Panel de Usuarios</h2>
      </div>

      <div class="nav-actions">
        <button @click="createUserModalOpen = true" class="btn btn-secondary btn-sm">+ Crear Usuario</button>
        <button @click="handleToggleTheme" class="btn btn-outline btn-sm">🌓</button>
        <button @click="handleLogout" class="btn btn-outline btn-sm" style="color: #ef4444;">Salir</button>
      </div>
    </header>

    <!-- Contenedor -->
    <main class="app-container">
      <div class="glass-panel" style="padding: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
          <div>
            <h1 style="color: var(--color-primary); font-size: 1.4rem; margin: 0;">Usuarios Registrados</h1>
            <p style="font-size: 0.85rem; color: #64748b; margin-top: 4px;">
              Directorio de funcionarios autorizados de ACUASAN E.S.P.
            </p>
          </div>

          <div style="display: flex; gap: 8px; align-items: center;">
            <span class="badge badge-primary">Directorio Oficial</span>
            <span class="badge badge-dark">{{ usersList.length }} Funcionarios</span>
            <button @click="fetchUsers" class="btn btn-outline btn-sm" style="padding: 4px 8px;">🔄</button>
          </div>
        </div>

        <!-- Buscador de Usuarios -->
        <div style="margin-bottom: 16px;">
          <input
            type="text"
            v-model="searchQuery"
            class="form-control"
            placeholder="Buscar funcionario por nombre, usuario o correo..."
            style="max-width: 400px;"
          >
        </div>

        <!-- Tabla de Usuarios Reactiva -->
        <div style="overflow-x: auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Funcionario</th>
                <th>Correo Electrónico</th>
                <th>Rol / Cargo</th>
                <th>Fecha Registro</th>
                <th style="text-align: right;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="isLoading">
                <td colspan="5" style="text-align: center; padding: 24px; color: #64748b;">
                  Cargando funcionarios del sistema...
                </td>
              </tr>
              <tr v-else-if="filteredUsers.length === 0">
                <td colspan="5" style="text-align: center; padding: 24px; color: #64748b;">
                  No se encontraron usuarios.
                </td>
              </tr>
              <tr v-for="user in filteredUsers" :key="user.username">
                <td>
                  <div style="font-weight: 700;">{{ user.name || user.username }}</div>
                  <div style="font-size: 0.75rem; color: #64748b;">@{{ user.username }}</div>
                </td>
                <td>{{ user.email }}</td>
                <td>
                  <span
                    class="badge"
                    :class="user.role === 'administrador' ? 'badge-primary' : (user.role === 'secretaria' ? 'badge-secondary' : 'badge-dark')"
                  >
                    {{ user.role }}
                  </span>
                </td>
                <td style="font-size: 0.8rem; color: #64748b;">
                  {{ user.createdAt ? new Date(user.createdAt).toLocaleDateString('es-CO') : 'Inicial' }}
                </td>
                <td style="text-align: right;">
                  <div style="display: inline-flex; gap: 6px; align-items: center;">
                    <button
                      @click="openEditModal(user)"
                      class="btn btn-outline btn-sm"
                      style="padding: 4px 8px; font-size: 0.75rem;"
                      title="Editar Usuario"
                    >
                      ✏️ Editar
                    </button>
                    <span v-if="user.username.toLowerCase() === 'admin'" class="badge badge-dark">Principal</span>
                    <button
                      v-else
                      @click="handleDeleteUser(user)"
                      class="btn btn-danger btn-sm"
                      style="padding: 4px 8px; font-size: 0.75rem;"
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>

    <!-- Modal Crear Usuario -->
    <div class="modal-overlay" :class="{ active: createUserModalOpen }">
      <div class="modal-content">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <h3 style="color: var(--color-primary); margin: 0;">Crear Nuevo Funcionario</h3>
          <button type="button" @click="createUserModalOpen = false" class="btn btn-outline btn-sm">✕</button>
        </div>

        <form @submit.prevent="submitCreateUser">
          <div class="form-group">
            <label class="form-label" for="new-name">Nombre Completo</label>
            <input type="text" id="new-name" v-model="newUserForm.name" class="form-control" placeholder="Ej: Nathalia Rueda" required>
          </div>

          <div class="form-group">
            <label class="form-label" for="new-username">Usuario / Cédula</label>
            <input type="text" id="new-username" v-model="newUserForm.username" class="form-control" placeholder="Ej: nathalia" required>
          </div>

          <div class="form-group">
            <label class="form-label" for="new-email">Correo Electrónico</label>
            <input type="email" id="new-email" v-model="newUserForm.email" class="form-control" placeholder="correo@acuasan.com" required>
          </div>

          <div class="form-group">
            <label class="form-label" for="new-role">Rol / Cargo</label>
            <select id="new-role" v-model="newUserForm.role" class="form-control" required>
              <option value="funcionario">Funcionario / Consulta</option>
              <option value="secretaria">Secretaría / Archivo</option>
              <option value="administrador">Administrador General</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="new-password">Contraseña Inicial</label>
            <input type="password" id="new-password" v-model="newUserForm.password" class="form-control" placeholder="••••••••" required>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button type="button" @click="createUserModalOpen = false" class="btn btn-outline">Cancelar</button>
            <button type="submit" class="btn btn-secondary" :disabled="isCreatingUser">
              <span v-if="isCreatingUser">Guardando...</span>
              <span v-else>Guardar Funcionario</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Editar Usuario -->
    <div class="modal-overlay" :class="{ active: editUserModalOpen }">
      <div class="modal-content">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
          <h3 style="color: var(--color-primary); margin: 0;">Editar Funcionario</h3>
          <button type="button" @click="editUserModalOpen = false" class="btn btn-outline btn-sm">✕</button>
        </div>

        <form @submit.prevent="submitEditUser">
          <div class="form-group">
            <label class="form-label" for="edit-username">Usuario / Identificador (No editable)</label>
            <input type="text" id="edit-username" :value="editForm.username" class="form-control" disabled style="opacity: 0.7; cursor: not-allowed;">
          </div>

          <div class="form-group">
            <label class="form-label" for="edit-name">Nombre Completo</label>
            <input type="text" id="edit-name" v-model="editForm.name" class="form-control" placeholder="Nombre completo del funcionario" required>
          </div>

          <div class="form-group">
            <label class="form-label" for="edit-email">Correo Electrónico</label>
            <input type="email" id="edit-email" v-model="editForm.email" class="form-control" placeholder="correo@acuasan.com" required>
          </div>

          <div class="form-group">
            <label class="form-label" for="edit-role">Rol / Cargo</label>
            <select id="edit-role" v-model="editForm.role" class="form-control" required>
              <option value="funcionario">Funcionario / Consulta</option>
              <option value="secretaria">Secretaría / Archivo</option>
              <option value="administrador">Administrador General</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="edit-password">Nueva Contraseña (Opcional)</label>
            <input type="password" id="edit-password" v-model="editForm.password" class="form-control" placeholder="Dejar en blanco para mantener la actual">
            <small style="font-size: 0.72rem; color: #64748b;">Solo llena este campo si deseas cambiarle la contraseña.</small>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button type="button" @click="editUserModalOpen = false" class="btn btn-outline">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="isUpdatingUser">
              <span v-if="isUpdatingUser">Guardando cambios...</span>
              <span v-else>Guardar Cambios</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { getSession, removeSession, apiRegister, showToast, toggleTheme } from '../services/auth.js';

const router = useRouter();

const usersList = ref([]);
const storageType = ref('mongodb_atlas');
const isLoading = ref(false);
const searchQuery = ref('');

const createUserModalOpen = ref(false);
const isCreatingUser = ref(false);
const newUserForm = reactive({
  name: '',
  username: '',
  email: '',
  role: 'funcionario',
  password: ''
});

const editUserModalOpen = ref(false);
const isUpdatingUser = ref(false);
const editForm = reactive({
  username: '',
  name: '',
  email: '',
  role: 'funcionario',
  password: ''
});

onMounted(() => {
  const user = getSession();
  if (!user || user.role !== 'administrador') {
    showToast('Acceso restringido para Administradores', 'warning');
    router.push('/dashboard');
    return;
  }
  fetchUsers();
});

const fetchUsers = async () => {
  isLoading.value = true;
  try {
    const res = await fetch('/api/users');
    const data = await res.json();
    if (data.success) {
      usersList.value = data.users || [];
      storageType.value = data.storage || 'mongodb_atlas';
    }
  } catch (err) {
    showToast('Error cargando usuarios', 'error');
  } finally {
    isLoading.value = false;
  }
};

const filteredUsers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return usersList.value;
  return usersList.value.filter(u =>
    (u.name && u.name.toLowerCase().includes(q)) ||
    (u.username && u.username.toLowerCase().includes(q)) ||
    (u.email && u.email.toLowerCase().includes(q)) ||
    (u.role && u.role.toLowerCase().includes(q))
  );
});

const openEditModal = (user) => {
  editForm.username = user.username;
  editForm.name = user.name || user.username;
  editForm.email = user.email || '';
  editForm.role = user.role || 'funcionario';
  editForm.password = '';
  editUserModalOpen.value = true;
};

const submitEditUser = async () => {
  isUpdatingUser.value = true;
  try {
    const res = await fetch('/api/update-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: editForm.username,
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        role: editForm.role,
        password: editForm.password ? editForm.password.trim() : undefined
      })
    });
    const data = await res.json();
    if (data.success) {
      showToast(`¡Usuario @${editForm.username} actualizado con éxito!`);
      editUserModalOpen.value = false;
      fetchUsers();
    } else {
      showToast(data.error || 'Error al actualizar usuario', 'error');
    }
  } catch (err) {
    showToast('Error conectando con el servidor', 'error');
  } finally {
    isUpdatingUser.value = false;
  }
};

const handleDeleteUser = async (user) => {
  if (!confirm(`¿Está seguro de eliminar al funcionario "${user.name}" (@${user.username}) del sistema?`)) return;

  try {
    const res = await fetch('/api/delete-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user.username })
    });
    const data = await res.json();
    if (data.success) {
      showToast(`Usuario @${user.username} eliminado.`);
      fetchUsers();
    } else {
      showToast(data.error || 'Error al eliminar usuario', 'error');
    }
  } catch (err) {
    showToast('Error en la petición', 'error');
  }
};

const submitCreateUser = async () => {
  isCreatingUser.value = true;
  try {
    const res = await apiRegister({ ...newUserForm });
    if (res.success) {
      showToast(`Usuario @${newUserForm.username} creado exitosamente.`);
      createUserModalOpen.value = false;
      newUserForm.name = '';
      newUserForm.username = '';
      newUserForm.email = '';
      newUserForm.role = 'funcionario';
      newUserForm.password = '';
      fetchUsers();
    } else {
      showToast(res.error || 'Error creando usuario', 'error');
    }
  } catch (err) {
    showToast('Error conectando con el servidor', 'error');
  } finally {
    isCreatingUser.value = false;
  }
};

const handleLogout = () => {
  removeSession();
  showToast('Sesión cerrada');
  router.push('/login');
};

const handleToggleTheme = () => {
  toggleTheme();
};
</script>
