<template>
  <v-container class="pa-6" max-width="1200">
    <v-row class="mb-4 align-center">
      <v-col>
        <h1 class="text-h5 font-weight-bold text-grey-darken-4">Usuarios</h1>
        <p class="text-body-2 text-medium-emphasis">
          Administra cuentas y roles de acceso (Node.js 24 + Sequelize)
        </p>
      </v-col>
      <v-col cols="auto">
        <v-btn color="primary" prepend-icon="mdi-account-plus" size="large" @click="openCreate">
          Nuevo Usuario
        </v-btn>
      </v-col>
    </v-row>

    <v-row class="mb-4">
      <v-col cols="12" sm="4">
        <v-card class="pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">Total Usuarios</div>
              <div class="text-h5 font-weight-bold mt-1">{{ users.length }}</div>
            </div>
            <v-avatar color="primary" variant="tonal" rounded="lg">
              <v-icon icon="mdi-account-group" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card class="pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">Administradores</div>
              <div class="text-h5 font-weight-bold mt-1">{{ adminCount }}</div>
            </div>
            <v-avatar color="deep-purple" variant="tonal" rounded="lg">
              <v-icon icon="mdi-shield-crown" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card class="pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">Empleados</div>
              <div class="text-h5 font-weight-bold mt-1">{{ employeeCount }}</div>
            </div>
            <v-avatar color="teal" variant="tonal" rounded="lg">
              <v-icon icon="mdi-badge-account-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="mb-4">
      <div class="pa-4 d-flex flex-wrap align-center justify-space-between ga-3">
        <v-text-field
          v-model="search"
          placeholder="Buscar por nombre o correo..."
          prepend-inner-icon="mdi-magnify"
          hide-details
          clearable
          min-width="260"
          max-width="360"
        />

        <v-chip-group v-model="roleFilter" mandatory color="primary">
          <v-chip value="todos" variant="tonal" filter>Todos</v-chip>
          <v-chip value="empleado" color="teal" variant="tonal" filter>Empleados</v-chip>
          <v-chip value="admin" color="primary" variant="tonal" filter>Admins</v-chip>
        </v-chip-group>
      </div>
    </v-card>

    <!-- Skeleton de carga -->
    <v-row v-if="loading">
      <v-col v-for="n in 3" :key="n" cols="12" sm="6" lg="4">
        <v-skeleton-loader type="card" rounded="xl" />
      </v-col>
    </v-row>

    <!-- Estado vacio -->
    <v-card v-else-if="filteredUsers.length === 0" class="pa-10 text-center">
      <v-avatar color="primary" variant="tonal" size="60" class="mb-3">
        <v-icon icon="mdi-account-search-outline" size="30" />
      </v-avatar>
      <div class="text-subtitle-1 font-weight-bold text-grey-darken-3">
        No se encontraron usuarios
      </div>
      <div class="text-body-2 text-medium-emphasis mt-1">
        Prueba otro filtro o crea un usuario nuevo.
      </div>
    </v-card>

    <!-- Grid de Tarjetas de Usuarios -->
    <v-row v-else>
      <v-col v-for="user in filteredUsers" :key="user.id" cols="12" sm="6" lg="4">
        <v-hover v-slot="{ isHovering, props }">
          <v-card
            v-bind="props"
            class="pa-5 d-flex flex-column h-100"
            :elevation="isHovering ? 6 : 1"
            border="t-lg"
            :style="{
              borderTopColor: user.role === 'admin' ? '#4F46E5' : '#0D9488',
            }"
          >
            <div class="d-flex align-center justify-space-between mb-4">
              <v-chip
                :color="user.role === 'admin' ? 'primary' : 'teal'"
                :prepend-icon="user.role === 'admin' ? 'mdi-shield-crown-outline' : 'mdi-account-outline'"
                size="small"
                variant="tonal"
              >
                {{ user.role }}
              </v-chip>
              <span class="text-caption text-medium-emphasis font-weight-medium">#{{ user.id }}</span>
            </div>

            <div class="d-flex align-center ga-3 mb-4 flex-grow-1">
              <v-avatar
                :color="user.role === 'admin' ? 'primary' : 'teal'"
                variant="tonal"
                size="48"
                rounded="xl"
              >
                <span class="text-subtitle-2 font-weight-bold">
                  {{ user.name?.slice(0, 2).toUpperCase() }}
                </span>
              </v-avatar>
              <div class="overflow-hidden">
                <div class="text-subtitle-1 font-weight-bold text-grey-darken-4 text-truncate">
                  {{ user.name }}
                </div>
                <div class="text-body-2 text-medium-emphasis text-truncate">
                  {{ user.email }}
                </div>
              </div>
            </div>

            <v-divider class="mb-3" />

            <div class="d-flex ga-2">
              <v-btn
                color="primary"
                variant="tonal"
                size="small"
                prepend-icon="mdi-pencil-outline"
                class="flex-grow-1"
                @click="openEdit(user)"
              >
                Editar
              </v-btn>
              <v-btn
                color="error"
                variant="tonal"
                size="small"
                prepend-icon="mdi-delete-outline"
                class="flex-grow-1"
                @click="confirmDelete(user)"
              >
                Eliminar
              </v-btn>
            </div>
          </v-card>
        </v-hover>
      </v-col>
    </v-row>

    <v-dialog v-model="dialog" max-width="480">
      <v-card class="pa-2">
        <v-card-title class="text-h6 font-weight-bold pt-4 px-4">
          {{ editingId ? 'Editar Usuario' : 'Nuevo Usuario' }}
        </v-card-title>
        <v-card-text class="px-4">
          <v-alert v-if="formError" type="error" variant="tonal" rounded="lg" class="mb-4">
            {{ formError }}
          </v-alert>

          <v-text-field v-model="form.name" label="Nombre completo" class="mb-2" />
          <v-text-field v-model="form.email" label="Correo electronico" type="email" class="mb-2" />
          <v-text-field
            v-model="form.password"
            :label="editingId ? 'Nueva contrasena (opcional)' : 'Contrasena'"
            type="password"
            class="mb-2"
          />
          <v-select v-model="form.role" label="Rol" :items="['admin', 'empleado']" />
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveUser">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card class="pa-2">
        <v-card-title class="text-h6 font-weight-bold pt-4 px-4">
          Eliminar usuario
        </v-card-title>
        <v-card-text class="px-4 text-body-2">
          Seguro que deseas eliminar a <strong>{{ userToDelete?.name }}</strong>? Esta accion no se puede deshacer.
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deleting" @click="removeUser">Eliminar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000" rounded="lg">
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { nodeApi } from '../services/api';

const users = ref([]);
const search = ref('');
const roleFilter = ref('todos');
const loading = ref(false);
const saving = ref(false);
const deleting = ref(false);
const dialog = ref(false);
const deleteDialog = ref(false);
const editingId = ref(null);
const userToDelete = ref(null);
const formError = ref('');

const form = reactive({
  name: '',
  email: '',
  password: '',
  role: 'empleado',
});

const snackbar = reactive({ show: false, text: '', color: 'success' });

const adminCount = computed(() => users.value.filter((u) => u.role === 'admin').length);
const employeeCount = computed(() => users.value.filter((u) => u.role === 'empleado').length);

const filteredUsers = computed(() => {
  const q = search.value?.toLowerCase().trim() || '';
  return users.value.filter((u) => {
    const matchesRole = roleFilter.value === 'todos' || u.role === roleFilter.value;
    if (!matchesRole) return false;
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });
});

function notify(text, color = 'success') {
  snackbar.text = text;
  snackbar.color = color;
  snackbar.show = true;
}

async function fetchUsers() {
  loading.value = true;
  try {
    const { data } = await nodeApi.get('/users');
    users.value = data.users;
  } catch (error) {
    notify(error.response?.data?.message || 'Error al cargar usuarios', 'error');
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingId.value = null;
  formError.value = '';
  form.name = '';
  form.email = '';
  form.password = '';
  form.role = 'empleado';
  dialog.value = true;
}

function openEdit(user) {
  editingId.value = user.id;
  formError.value = '';
  form.name = user.name;
  form.email = user.email;
  form.password = '';
  form.role = user.role;
  dialog.value = true;
}

function confirmDelete(user) {
  userToDelete.value = user;
  deleteDialog.value = true;
}

async function saveUser() {
  formError.value = '';
  saving.value = true;
  try {
    const payload = {
      name: form.name,
      email: form.email,
      role: form.role,
    };
    if (form.password) {
      payload.password = form.password;
    }

    if (editingId.value) {
      await nodeApi.put(`/users/${editingId.value}`, payload);
      notify('Usuario actualizado');
    } else {
      await nodeApi.post('/users', payload);
      notify('Usuario creado');
    }
    dialog.value = false;
    await fetchUsers();
  } catch (error) {
    formError.value = error.response?.data?.message || 'Error al guardar usuario';
  } finally {
    saving.value = false;
  }
}

async function removeUser() {
  if (!userToDelete.value) return;
  deleting.value = true;
  try {
    await nodeApi.delete(`/users/${userToDelete.value.id}`);
    notify('Usuario eliminado');
    deleteDialog.value = false;
    await fetchUsers();
  } catch (error) {
    notify(error.response?.data?.message || 'Error al eliminar usuario', 'error');
  } finally {
    deleting.value = false;
  }
}

onMounted(fetchUsers);
</script>