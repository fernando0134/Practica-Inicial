<template>
  <v-container class="pa-6" max-width="1200">
    <v-row class="mb-4 align-center">
      <v-col>
        <div class="d-flex align-center ga-2">
          <h1 class="text-h5 font-weight-bold text-grey-darken-4">Categorias</h1>
          <v-chip size="x-small" color="error" variant="tonal">Laravel 13 · PHP 8.5</v-chip>
        </div>
        <p class="text-body-2 text-medium-emphasis">
          Catalogo de categorias conectado al servicio Laravel y PostgreSQL
        </p>
      </v-col>
      <v-col v-if="isAdmin" cols="auto">
        <v-btn color="primary" prepend-icon="mdi-plus" size="large" @click="openCreate">
          Nueva Categoria
        </v-btn>
      </v-col>
    </v-row>

    <v-card class="mb-4">
      <div class="pa-4 d-flex flex-wrap align-center justify-space-between ga-3">
        <v-text-field
          v-model="search"
          placeholder="Buscar categoria..."
          prepend-inner-icon="mdi-magnify"
          hide-details
          clearable
          min-width="260"
          max-width="360"
        />

        <v-chip-group v-model="statusFilter" mandatory color="primary">
          <v-chip value="todas" variant="tonal" filter>Todas</v-chip>
          <v-chip value="activas" color="success" variant="tonal" filter>Activas</v-chip>
          <v-chip value="inactivas" color="grey" variant="tonal" filter>Inactivas</v-chip>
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
    <v-card v-else-if="filteredCategories.length === 0" class="pa-10 text-center">
      <v-avatar color="primary" variant="tonal" size="60" class="mb-3">
        <v-icon icon="mdi-tag-multiple-outline" size="30" />
      </v-avatar>
      <div class="text-subtitle-1 font-weight-bold text-grey-darken-3">
        No hay categorias para mostrar
      </div>
      <div class="text-body-2 text-medium-emphasis mt-1">
        {{
          isAdmin
            ? 'Crea una categoria nueva o prueba otro filtro.'
            : 'Aun no hay categorias registradas.'
        }}
      </div>
    </v-card>

    <!-- Grid de Tarjetas de Categorias -->
    <v-row v-else>
      <v-col v-for="cat in filteredCategories" :key="cat.id" cols="12" sm="6" lg="4">
        <v-hover v-slot="{ isHovering, props }">
          <v-card
            v-bind="props"
            class="pa-5 d-flex flex-column h-100"
            :elevation="isHovering ? 6 : 1"
            border="t-lg"
            :style="{ borderTopColor: cat.color || '#4F46E5' }"
          >
            <div class="d-flex align-center justify-space-between mb-3">
              <v-chip
                :color="cat.is_active ? 'success' : 'grey'"
                :prepend-icon="cat.is_active ? 'mdi-check-circle-outline' : 'mdi-minus-circle-outline'"
                size="small"
                variant="tonal"
              >
                {{ cat.is_active ? 'Activa' : 'Inactiva' }}
              </v-chip>
              <span class="text-caption text-medium-emphasis font-weight-medium">#{{ cat.id }}</span>
            </div>

            <div class="d-flex align-center ga-2 mb-2">
              <span
                class="rounded-circle d-inline-block flex-shrink-0"
                :style="{ width: '12px', height: '12px', backgroundColor: cat.color || '#4F46E5' }"
              />
              <h3 class="text-subtitle-1 font-weight-bold text-grey-darken-4 text-truncate">
                {{ cat.name }}
              </h3>
            </div>

            <p class="text-body-2 text-medium-emphasis flex-grow-1 mb-4">
              {{ cat.description || 'Sin descripcion adicional.' }}
            </p>

            <div class="d-flex align-center justify-space-between mb-3">
              <span class="text-caption text-medium-emphasis">Color asignado</span>
              <v-chip :color="cat.color" size="x-small" variant="flat">
                {{ cat.color }}
              </v-chip>
            </div>

            <template v-if="isAdmin">
              <v-divider class="mb-3" />
              <div class="d-flex ga-2">
                <v-btn
                  color="primary"
                  variant="tonal"
                  size="small"
                  prepend-icon="mdi-pencil-outline"
                  class="flex-grow-1"
                  @click="openEdit(cat)"
                >
                  Editar
                </v-btn>
                <v-btn
                  color="error"
                  variant="tonal"
                  size="small"
                  prepend-icon="mdi-delete-outline"
                  class="flex-grow-1"
                  @click="confirmDelete(cat)"
                >
                  Eliminar
                </v-btn>
              </div>
            </template>
          </v-card>
        </v-hover>
      </v-col>
    </v-row>

    <v-dialog v-model="dialog" max-width="480">
      <v-card class="pa-2">
        <v-card-title class="text-h6 font-weight-bold pt-4 px-4">
          {{ editingId ? 'Editar Categoria' : 'Nueva Categoria' }}
        </v-card-title>
        <v-card-text class="px-4">
          <v-alert v-if="formError" type="error" variant="tonal" rounded="lg" class="mb-4">
            {{ formError }}
          </v-alert>

          <v-text-field v-model="form.name" label="Nombre" class="mb-2" />
          <v-textarea v-model="form.description" label="Descripcion" rows="2" class="mb-3" />

          <div class="text-caption text-medium-emphasis mb-2">Color identificador</div>
          <div class="d-flex flex-wrap ga-2 mb-3">
            <v-chip
              v-for="opt in colorOptions"
              :key="opt.value"
              :color="opt.value"
              :variant="form.color === opt.value ? 'flat' : 'outlined'"
              size="small"
              @click="form.color = opt.value"
            >
              <v-icon v-if="form.color === opt.value" start icon="mdi-check" size="14" />
              {{ opt.label }}
            </v-chip>
          </div>

          <v-switch v-model="form.is_active" label="Categoria activa" color="primary" hide-details />
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" :loading="saving" @click="saveCategory">Guardar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card class="pa-2">
        <v-card-title class="text-h6 font-weight-bold pt-4 px-4">
          Eliminar categoria
        </v-card-title>
        <v-card-text class="px-4 text-body-2">
          Seguro que deseas eliminar la categoria <strong>{{ catToDelete?.name }}</strong>?
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn variant="text" @click="deleteDialog = false">Cancelar</v-btn>
          <v-btn color="error" :loading="deleting" @click="removeCategory">Eliminar</v-btn>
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
import { laravelApi } from '../services/api';
import { useAuth } from '../stores/auth';

const { isAdmin } = useAuth();

const colorOptions = [
  { label: 'Indigo', value: '#4F46E5' },
  { label: 'Azul', value: '#1976D2' },
  { label: 'Rojo', value: '#E53935' },
  { label: 'Verde', value: '#10B981' },
  { label: 'Naranja', value: '#F59E0B' },
  { label: 'Morado', value: '#8E24AA' },
];

const categories = ref([]);
const search = ref('');
const statusFilter = ref('todas');
const loading = ref(false);
const saving = ref(false);
const deleting = ref(false);
const dialog = ref(false);
const deleteDialog = ref(false);
const editingId = ref(null);
const catToDelete = ref(null);
const formError = ref('');

const form = reactive({
  name: '',
  description: '',
  color: '#4F46E5',
  is_active: true,
});

const snackbar = reactive({ show: false, text: '', color: 'success' });

const filteredCategories = computed(() => {
  const q = search.value?.toLowerCase().trim() || '';
  return categories.value.filter((c) => {
    if (statusFilter.value === 'activas' && !c.is_active) return false;
    if (statusFilter.value === 'inactivas' && c.is_active) return false;
    if (!q) return true;
    return (
      c.name?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q)
    );
  });
});

function notify(text, color = 'success') {
  snackbar.text = text;
  snackbar.color = color;
  snackbar.show = true;
}

async function fetchCategories() {
  loading.value = true;
  try {
    const { data } = await laravelApi.get('/categories');
    categories.value = data.categories;
  } catch (error) {
    notify(error.response?.data?.message || 'Error al cargar categorias', 'error');
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingId.value = null;
  formError.value = '';
  form.name = '';
  form.description = '';
  form.color = '#4F46E5';
  form.is_active = true;
  dialog.value = true;
}

function openEdit(cat) {
  editingId.value = cat.id;
  formError.value = '';
  form.name = cat.name;
  form.description = cat.description || '';
  form.color = cat.color || '#4F46E5';
  form.is_active = Boolean(cat.is_active);
  dialog.value = true;
}

function confirmDelete(cat) {
  catToDelete.value = cat;
  deleteDialog.value = true;
}

async function saveCategory() {
  formError.value = '';
  saving.value = true;
  try {
    const payload = {
      name: form.name,
      description: form.description,
      color: form.color,
      is_active: form.is_active,
    };

    if (editingId.value) {
      await laravelApi.put(`/categories/${editingId.value}`, payload);
      notify('Categoria actualizada');
    } else {
      await laravelApi.post('/categories', payload);
      notify('Categoria creada');
    }
    dialog.value = false;
    await fetchCategories();
  } catch (error) {
    formError.value = error.response?.data?.message || 'Error al guardar categoria';
  } finally {
    saving.value = false;
  }
}

async function removeCategory() {
  if (!catToDelete.value) return;
  deleting.value = true;
  try {
    await laravelApi.delete(`/categories/${catToDelete.value.id}`);
    notify('Categoria eliminada');
    deleteDialog.value = false;
    await fetchCategories();
  } catch (error) {
    notify(error.response?.data?.message || 'Error al eliminar categoria', 'error');
  } finally {
    deleting.value = false;
  }
}

onMounted(fetchCategories);
</script>