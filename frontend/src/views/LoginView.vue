<template>
  <v-container fluid class="auth-bg fill-height d-flex align-center justify-center pa-4">
    <v-card width="440" class="pa-6 pa-sm-8" elevation="10" :border="false">
      <div class="text-center mb-6">
        <v-avatar color="primary" variant="tonal" size="56" rounded="xl" class="mb-3">
          <v-icon icon="mdi-shield-lock-outline" size="30" />
        </v-avatar>
        <h1 class="text-h5 font-weight-bold text-grey-darken-4">
          Bienvenido a TaskFlow
        </h1>
        <p class="text-body-2 text-medium-emphasis mt-1">
          Inicia sesion para gestionar usuarios, tareas y categorias
        </p>
      </div>

      <v-alert v-if="errorMsg" type="error" variant="tonal" rounded="lg" class="mb-4">
        {{ errorMsg }}
      </v-alert>

      <v-form @submit.prevent="handleLogin">
        <v-text-field
          v-model="form.email"
          label="Correo electronico"
          type="email"
          prepend-inner-icon="mdi-email-outline"
          required
          class="mb-2"
        />

        <v-text-field
          v-model="form.password"
          label="Contrasena"
          :type="showPassword ? 'text' : 'password'"
          prepend-inner-icon="mdi-lock-outline"
          :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
          required
          class="mb-4"
          @click:append-inner="showPassword = !showPassword"
        />

        <v-btn
          type="submit"
          color="primary"
          block
          size="large"
          :loading="loading"
        >
          Iniciar sesion
        </v-btn>
      </v-form>

      <v-divider class="my-5" />

      <div class="text-center text-body-2">
        <span class="text-medium-emphasis">No tienes cuenta? </span>
        <router-link to="/register" class="text-primary font-weight-bold text-decoration-none">
          Registrate como empleado
        </router-link>
      </div>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { nodeApi } from '../services/api';
import { useAuth } from '../stores/auth';

const router = useRouter();
const { setAuth } = useAuth();

const form = reactive({
  email: '',
  password: '',
});

const showPassword = ref(false);
const loading = ref(false);
const errorMsg = ref('');

async function handleLogin() {
  errorMsg.value = '';
  loading.value = true;
  try {
    const { data } = await nodeApi.post('/auth/login', form);
    setAuth(data.token, data.user);
    router.push('/tasks');
  } catch (error) {
    errorMsg.value = error.response?.data?.message || 'Error al iniciar sesion';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth-bg {
  background: linear-gradient(135deg, #eef2ff 0%, #f8fafc 50%, #e0f2fe 100%);
}
</style>
