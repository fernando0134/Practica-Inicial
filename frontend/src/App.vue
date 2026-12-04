<template>
  <v-app>
    <template v-if="isAuthenticated">
      <v-navigation-drawer v-model="drawer" width="260" color="surface" border="e">
        <div class="pa-5 d-flex align-center ga-3">
          <v-avatar color="primary" variant="tonal" size="42" rounded="lg">
            <v-icon icon="mdi-layers-triple" size="24" />
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-grey-darken-4">
              TaskFlow
            </div>
            <div class="text-caption text-medium-emphasis">
              Node 24 · Laravel 13
            </div>
          </div>
        </div>

        <v-divider class="mx-4 mb-2" />

        <v-list nav density="comfortable" class="px-3">
          <v-list-subheader class="text-uppercase text-caption font-weight-bold">
            Modulos
          </v-list-subheader>

          <v-list-item
            to="/tasks"
            prepend-icon="mdi-checkbox-marked-circle-outline"
            title="Tareas"
            color="primary"
            rounded="lg"
            class="mb-1"
          />

          <v-list-item
            to="/categories"
            prepend-icon="mdi-tag-multiple-outline"
            title="Categorias"
            color="primary"
            rounded="lg"
            class="mb-1"
          />

          <v-list-item
            v-if="isAdmin"
            to="/users"
            prepend-icon="mdi-account-group-outline"
            title="Usuarios"
            color="primary"
            rounded="lg"
          />
        </v-list>

        <template #append>
          <div class="pa-3">
            <v-card variant="tonal" color="primary" class="pa-3" :border="false">
              <div class="d-flex align-center ga-3">
                <v-avatar color="primary" size="38">
                  <span class="text-white font-weight-bold text-body-2">
                    {{ userInitials }}
                  </span>
                </v-avatar>
                <div class="flex-grow-1 overflow-hidden">
                  <div class="text-body-2 font-weight-bold text-truncate text-grey-darken-4">
                    {{ state.user?.name }}
                  </div>
                  <v-chip
                    size="x-small"
                    :color="isAdmin ? 'primary' : 'secondary'"
                    variant="flat"
                    class="mt-1"
                  >
                    {{ state.user?.role }}
                  </v-chip>
                </div>
                <v-btn
                  icon="mdi-logout"
                  size="small"
                  variant="text"
                  color="grey-darken-2"
                  title="Cerrar sesion"
                  @click="handleLogout"
                />
              </div>
            </v-card>
          </div>
        </template>
      </v-navigation-drawer>

      <v-app-bar color="surface" elevation="0" border="b" height="64">
        <v-app-bar-nav-icon @click="drawer = !drawer" />
        <v-toolbar-title class="text-subtitle-1 font-weight-bold text-grey-darken-3">
          {{ pageTitle }}
        </v-toolbar-title>
        <v-spacer />
        <v-chip
          class="mr-4"
          size="small"
          :color="isAdmin ? 'primary' : 'teal'"
          variant="tonal"
          prepend-icon="mdi-shield-account-outline"
        >
          Modo {{ isAdmin ? 'Administrador' : 'Empleado' }}
        </v-chip>
      </v-app-bar>
    </template>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from './stores/auth';

const router = useRouter();
const route = useRoute();
const { state, isAuthenticated, isAdmin, logout } = useAuth();
const drawer = ref(true);

const userInitials = computed(() => {
  const name = state.user?.name || 'U';
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
});

const pageTitle = computed(() => {
  if (route.path === '/users') return 'Administracion de Usuarios';
  if (route.path === '/categories') return 'Catalogo de Categorias';
  return isAdmin.value ? 'Panel de Tareas' : 'Mis Tareas Asignadas';
});

function handleLogout() {
  logout();
  router.push('/login');
}
</script>
