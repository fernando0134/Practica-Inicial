<template>
  <v-container class="pa-6" max-width="1200">
    <!-- Cabecera -->
    <v-row class="mb-4 align-center">
      <v-col>
        <h1 class="text-h5 font-weight-bold text-grey-darken-4">
          {{ isAdmin ? 'Tareas y Asignaciones' : `Hola, ${state.user?.name || 'Empleado'}` }}
        </h1>
        <p class="text-body-2 text-medium-emphasis">
          {{
            isAdmin
              ? 'Asigna tareas a empleados y supervisa su estado en tiempo real'
              : 'Aqui tienes tus tareas asignadas. Mueve cada tarea segun tu avance.'
          }}
        </p>
      </v-col>
      <v-col v-if="isAdmin" cols="auto">
        <v-btn color="primary" prepend-icon="mdi-plus" size="large" @click="openCreate">
          Asignar Tarea
        </v-btn>
      </v-col>
    </v-row>

    <!-- Barra de progreso personal para Empleado -->
    <v-card v-if="!isAdmin" class="pa-4 mb-4" variant="tonal" color="primary" :border="false">
      <div class="d-flex align-center justify-space-between mb-2">
        <div class="text-body-2 font-weight-bold text-grey-darken-4">
          Tu progreso general
        </div>
        <div class="text-caption font-weight-bold text-primary">
          {{ countByStatus('completada') }} de {{ tasks.length }} completadas ({{ completionPercent }}%)
        </div>
      </div>
      <v-progress-linear
        :model-value="completionPercent"
        color="primary"
        bg-color="white"
        height="10"
        rounded
      />
    </v-card>

    <!-- Tarjetas KPI -->
    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">Pendientes</div>
              <div class="text-h5 font-weight-bold mt-1">{{ countByStatus('pendiente') }}</div>
            </div>
            <v-avatar color="blue-grey" variant="tonal" rounded="lg">
              <v-icon icon="mdi-clock-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">En Progreso</div>
              <div class="text-h5 font-weight-bold mt-1">{{ countByStatus('en_progreso') }}</div>
            </div>
            <v-avatar color="warning" variant="tonal" rounded="lg">
              <v-icon icon="mdi-progress-clock" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">Completadas</div>
              <div class="text-h5 font-weight-bold mt-1">{{ countByStatus('completada') }}</div>
            </div>
            <v-avatar color="success" variant="tonal" rounded="lg">
              <v-icon icon="mdi-check-circle-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="pa-4">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-medium-emphasis">Canceladas</div>
              <div class="text-h5 font-weight-bold mt-1">{{ countByStatus('cancelado') }}</div>
            </div>
            <v-avatar color="error" variant="tonal" rounded="lg">
              <v-icon icon="mdi-close-circle-outline" />
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Barra de busqueda y filtro por estado -->
    <v-card class="mb-4">
      <div class="pa-4 d-flex flex-wrap align-center justify-space-between ga-3">
        <v-text-field
          v-model="search"
          :placeholder="isAdmin ? 'Buscar tarea o empleado...' : 'Buscar en mis tareas...'"
          prepend-inner-icon="mdi-magnify"
          hide-details
          clearable
          style="min-width: 260px; max-width: 360px"
        />

        <v-chip-group v-model="statusFilter" mandatory color="primary">
          <v-chip value="todas" variant="tonal" filter>Todas</v-chip>
          <v-chip value="pendiente" color="blue-grey" variant="tonal" filter>Pendiente</v-chip>
          <v-chip value="en_progreso" color="warning" variant="tonal" filter>En progreso</v-chip>
          <v-chip value="completada" color="success" variant="tonal" filter>Completada</v-chip>
          <v-chip value="cancelado" color="error" variant="tonal" filter>Cancelada</v-chip>
        </v-chip-group>
      </div>
    </v-card>

    <!-- Skeleton de carga -->
    <v-row v-if="loading">
      <v-col v-for="n in 3" :key="n" cols="12" md="6" lg="4">
        <v-skeleton-loader type="card" rounded="xl" />
      </v-col>
    </v-row>

    <!-- Estado vacio -->
    <v-card v-else-if="filteredTasks.length === 0" class="pa-10 text-center">
      <v-avatar color="primary" variant="tonal" size="60" class="mb-3">
        <v-icon icon="mdi-clipboard-check-outline" size="30" />
      </v-avatar>
      <div class="text-subtitle-1 font-weight-bold text-grey-darken-3">
        No hay tareas para mostrar
      </div>
      <div class="text-body-2 text-medium-emphasis mt-1">
        {{
          isAdmin
            ? 'Crea una nueva tarea o cambia el filtro de busqueda.'
            : 'Prueba cambiando el filtro o espera a que el administrador te asigne nuevas tareas.'
        }}
      </div>
    </v-card>

    <!-- Grid de Tarjetas (Admin y Empleado) -->
    <v-row v-else>
      <v-col v-for="task in filteredTasks" :key="task.id" cols="12" md="6" lg="4">
        <v-card
          class="pa-5 d-flex flex-column h-100 item-card"
          :style="{ borderTop: `4px solid ${statusMeta(task.status).hex}` }"
        >
          <div class="d-flex align-center justify-space-between mb-3">
            <div class="status-pill" :class="`status-pill--${task.status}`">
              <span class="status-dot" />
              <v-icon :icon="statusMeta(task.status).icon" size="15" />
              <span>{{ statusMeta(task.status).label }}</span>
            </div>
            <span class="text-caption text-medium-emphasis font-weight-medium">#{{ task.id }}</span>
          </div>

          <h3 class="text-subtitle-1 font-weight-bold text-grey-darken-4 mb-2">
            {{ task.title }}
          </h3>

          <p class="text-body-2 text-medium-emphasis flex-grow-1 mb-4">
            {{ task.description || 'Sin descripcion adicional.' }}
          </p>

          <!-- Barra segmentada de estado -->
          <div class="mb-4">
            <div class="d-flex justify-space-between text-caption text-medium-emphasis mb-1">
              <span>Estado de avance</span>
              <span class="font-weight-bold" :style="{ color: statusMeta(task.status).hex }">
                {{
                  task.status === 'cancelado'
                    ? 'Cancelada'
                    : `${statusMeta(task.status).step}/3 · ${statusMeta(task.status).percent}%`
                }}
              </span>
            </div>
            <div class="d-flex ga-1">
              <button
                v-for="step in progressSteps"
                :key="step.value"
                type="button"
                class="step-segment"
                :class="{ 'step-segment--readonly': isAdmin }"
                :style="{
                  backgroundColor:
                    task.status === 'cancelado'
                      ? '#EF4444'
                      : statusMeta(task.status).step >= step.step
                        ? statusMeta(task.status).hex
                        : '#E2E8F0',
                }"
                :title="isAdmin ? step.title : `Cambiar a ${step.title}`"
                @click="!isAdmin && updateEmployeeStatus(task, step.value)"
              />
            </div>
          </div>

          <!-- Responsable / Creador -->
          <div class="d-flex align-center justify-space-between text-caption text-medium-emphasis mb-3">
            <div v-if="isAdmin" class="d-flex align-center ga-2">
              <v-avatar color="teal" variant="tonal" size="24">
                <span class="text-caption font-weight-bold">
                  {{ task.assignee?.name?.slice(0, 2).toUpperCase() || '?' }}
                </span>
              </v-avatar>
              <span class="font-weight-medium text-grey-darken-2">
                {{ task.assignee?.name || 'Sin asignar' }}
              </span>
            </div>
            <div v-else class="d-flex align-center ga-1">
              <v-icon icon="mdi-account-tie-outline" size="16" />
              <span>De: {{ task.creator?.name || 'Admin' }}</span>
            </div>
            <span>{{ formatDate(task.createdAt) }}</span>
          </div>

          <v-divider class="mb-3" />

          <!-- Acciones Admin -->
          <div v-if="isAdmin" class="d-flex ga-2">
            <v-btn
              color="primary"
              variant="tonal"
              size="small"
              prepend-icon="mdi-pencil-outline"
              class="flex-grow-1"
              @click="openEdit(task)"
            >
              Editar
            </v-btn>
            <v-btn
              color="error"
              variant="tonal"
              size="small"
              prepend-icon="mdi-delete-outline"
              class="flex-grow-1"
              @click="confirmDelete(task)"
            >
              Eliminar
            </v-btn>
          </div>

          <!-- Acciones rapidas Empleado -->
          <div v-else class="d-flex flex-wrap ga-1">
            <v-btn
              v-for="opt in statusItems"
              :key="opt.value"
              size="x-small"
              :color="task.status === opt.value ? opt.color : 'grey-darken-1'"
              :variant="task.status === opt.value ? 'flat' : 'tonal'"
              class="flex-grow-1"
              :prepend-icon="opt.icon"
              @click="updateEmployeeStatus(task, opt.value)"
            >
              {{ opt.shortTitle }}
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Dialog crear / editar (Admin) con selector visual de estado -->
    <v-dialog v-model="dialog" max-width="540">
      <v-card class="pa-2">
        <v-card-title class="text-h6 font-weight-bold pt-4 px-4">
          {{ editingId ? 'Editar Tarea' : 'Asignar Nueva Tarea' }}
        </v-card-title>
        <v-card-text class="px-4">
          <v-alert v-if="formError" type="error" variant="tonal" rounded="lg" class="mb-4">
            {{ formError }}
          </v-alert>

          <v-text-field v-model="form.title" label="Titulo de la tarea" class="mb-2" />
          <v-textarea v-model="form.description" label="Descripcion" rows="3" class="mb-2" />
          <v-select
            v-model="form.assignedTo"
            label="Asignar a empleado"
            :items="employees"
            item-title="name"
            item-value="id"
            prepend-inner-icon="mdi-account-outline"
            no-data-text="No hay usuarios con rol empleado"
            class="mb-3"
          />

          <div class="text-caption font-weight-bold text-medium-emphasis mb-2">
            Estado de la tarea
          </div>
          <v-row dense>
            <v-col v-for="opt in statusItems" :key="opt.value" cols="6" sm="3">
              <v-card
                class="pa-3 text-center cursor-pointer status-option"
                :variant="form.status === opt.value ? 'tonal' : 'outlined'"
                :color="form.status === opt.value ? opt.color : 'grey-lighten-1'"
                rounded="lg"
                @click="form.status = opt.value"
              >
                <v-icon
                  :icon="opt.icon"
                  :color="form.status === opt.value ? opt.color : 'grey-darken-1'"
                  size="22"
                  class="mb-1"
                />
                <div
                  class="text-caption font-weight-bold"
                  :class="form.status === opt.value ? '' : 'text-grey-darken-2'"
                >
                  {{ opt.title }}
                </div>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveTask">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Dialog confirmar eliminacion -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card class="pa-2">
        <v-card-title class="text-h6 font-weight-bold pt-4 px-4">
          Eliminar tarea
        </v-card-title>
        <v-card-text class="px-4 text-body-2">
          Seguro que deseas eliminar la tarea <strong>{{ taskToDelete?.title }}</strong>?
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deleting" @click="removeTask">Eliminar</v-btn>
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
import { useAuth } from '../stores/auth';

const { state, isAdmin } = useAuth();

const STATUS_MAP = {
  pendiente: {
    label: 'Pendiente',
    shortTitle: 'Pendiente',
    color: 'blue-grey',
    hex: '#64748B',
    icon: 'mdi-clock-outline',
    step: 1,
    percent: 20,
  },
  en_progreso: {
    label: 'En progreso',
    shortTitle: 'En curso',
    color: 'warning',
    hex: '#F59E0B',
    icon: 'mdi-progress-clock',
    step: 2,
    percent: 60,
  },
  completada: {
    label: 'Completada',
    shortTitle: 'Lista',
    color: 'success',
    hex: '#10B981',
    icon: 'mdi-check-circle-outline',
    step: 3,
    percent: 100,
  },
  cancelado: {
    label: 'Cancelada',
    shortTitle: 'Cancelar',
    color: 'error',
    hex: '#EF4444',
    icon: 'mdi-close-circle-outline',
    step: 0,
    percent: 100,
  },
};

const statusItems = [
  { title: 'Pendiente', shortTitle: 'Pendiente', value: 'pendiente', color: 'blue-grey', icon: 'mdi-clock-outline', step: 1 },
  { title: 'En progreso', shortTitle: 'En curso', value: 'en_progreso', color: 'warning', icon: 'mdi-progress-clock', step: 2 },
  { title: 'Completada', shortTitle: 'Lista', value: 'completada', color: 'success', icon: 'mdi-check-circle-outline', step: 3 },
  { title: 'Cancelada', shortTitle: 'Cancelar', value: 'cancelado', color: 'error', icon: 'mdi-close-circle-outline', step: 0 },
];

const progressSteps = statusItems.filter((item) => item.value !== 'cancelado');

const tasks = ref([]);
const employees = ref([]);
const search = ref('');
const statusFilter = ref('todas');
const loading = ref(false);
const saving = ref(false);
const deleting = ref(false);
const dialog = ref(false);
const deleteDialog = ref(false);
const editingId = ref(null);
const taskToDelete = ref(null);
const formError = ref('');

const form = reactive({
  title: '',
  description: '',
  assignedTo: null,
  status: 'pendiente',
});

const snackbar = reactive({ show: false, text: '', color: 'success' });

const filteredTasks = computed(() => {
  const q = search.value?.toLowerCase().trim() || '';
  return tasks.value.filter((t) => {
    const matchesStatus = statusFilter.value === 'todas' || t.status === statusFilter.value;
    if (!matchesStatus) return false;
    if (!q) return true;
    return (
      t.title?.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q) ||
      t.assignee?.name?.toLowerCase().includes(q)
    );
  });
});

const completionPercent = computed(() => {
  if (tasks.value.length === 0) return 0;
  return Math.round((countByStatus('completada') / tasks.value.length) * 100);
});

function statusMeta(status) {
  return STATUS_MAP[status] || STATUS_MAP.pendiente;
}

function countByStatus(status) {
  return tasks.value.filter((t) => t.status === status).length;
}

function notify(text, color = 'success') {
  snackbar.text = text;
  snackbar.color = color;
  snackbar.show = true;
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
  });
}

async function fetchTasks() {
  loading.value = true;
  try {
    const { data } = await nodeApi.get('/tasks');
    tasks.value = data.tasks;
  } catch (error) {
    notify(error.response?.data?.message || 'Error al cargar tareas', 'error');
  } finally {
    loading.value = false;
  }
}

async function fetchEmployees() {
  if (!isAdmin.value) return;
  try {
    const { data } = await nodeApi.get('/users?role=empleado');
    employees.value = data.users;
  } catch {
    notify('Error al cargar empleados', 'error');
  }
}

function openCreate() {
  editingId.value = null;
  formError.value = '';
  form.title = '';
  form.description = '';
  form.assignedTo = employees.value[0]?.id || null;
  form.status = 'pendiente';
  dialog.value = true;
}

function openEdit(task) {
  editingId.value = task.id;
  formError.value = '';
  form.title = task.title;
  form.description = task.description || '';
  form.assignedTo = task.assignedTo;
  form.status = task.status;
  dialog.value = true;
}

function confirmDelete(task) {
  taskToDelete.value = task;
  deleteDialog.value = true;
}

async function saveTask() {
  formError.value = '';
  saving.value = true;
  try {
    const payload = {
      title: form.title,
      description: form.description,
      assignedTo: form.assignedTo,
      status: form.status,
    };

    if (editingId.value) {
      await nodeApi.put(`/tasks/${editingId.value}`, payload);
      notify('Tarea actualizada');
    } else {
      await nodeApi.post('/tasks', payload);
      notify('Tarea asignada correctamente');
    }
    dialog.value = false;
    await fetchTasks();
  } catch (error) {
    formError.value = error.response?.data?.message || 'Error al guardar tarea';
  } finally {
    saving.value = false;
  }
}

async function updateEmployeeStatus(task, newStatus) {
  if (task.status === newStatus) return;
  try {
    await nodeApi.put(`/tasks/${task.id}`, { status: newStatus });
    task.status = newStatus;
    notify(`Estado actualizado a ${statusMeta(newStatus).label}`);
  } catch (error) {
    notify(error.response?.data?.message || 'Error al actualizar estado', 'error');
  }
}

async function removeTask() {
  if (!taskToDelete.value) return;
  deleting.value = true;
  try {
    await nodeApi.delete(`/tasks/${taskToDelete.value.id}`);
    notify('Tarea eliminada');
    deleteDialog.value = false;
    await fetchTasks();
  } catch (error) {
    notify(error.response?.data?.message || 'Error al eliminar tarea', 'error');
  } finally {
    deleting.value = false;
  }
}

onMounted(async () => {
  await Promise.all([fetchTasks(), fetchEmployees()]);
});
</script>

<style scoped>
.item-card {
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.item-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08) !important;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: currentColor;
}

.status-pill--pendiente {
  background-color: #f1f5f9;
  color: #475569;
}

.status-pill--en_progreso {
  background-color: #fef3c7;
  color: #b45309;
}

.status-pill--completada {
  background-color: #d1fae5;
  color: #047857;
}

.status-pill--cancelado {
  background-color: #fee2e2;
  color: #b91c1c;
}

.step-segment {
  flex: 1;
  height: 7px;
  border-radius: 999px;
  border: none;
  cursor: pointer;
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.step-segment:hover {
  opacity: 0.85;
  transform: scaleY(1.25);
}
.step-segment--readonly {
  cursor: default;
}
.step-segment--readonly:hover {
  opacity: 1;
  transform: none;
}

.status-option {
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
</style>
