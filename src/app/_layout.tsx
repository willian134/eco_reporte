import { Stack, useRouter, useSegments } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { SesionProvider, useSesion } from '@/context/SesionContext';
import { migrarBaseDeDatos } from '@/db/database';
import { configurarNotificaciones } from '@/nativo/notificaciones';

function NavegacionRaiz() {
  const { usuario, cargando } = useSesion();
  const segmentos = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (cargando) return;
    const enAuth = segmentos[0] === 'login' || segmentos[0] === 'registro';
    const enTabs = segmentos[0] === '(tabs)';

    if (!usuario && !enAuth) {
      router.replace('/login');
    } else if (usuario && !enTabs) {
      router.replace('/(tabs)');
    }
  }, [usuario, cargando, segmentos]);

  if (cargando) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colores.fondo }}>
        <ActivityIndicator size="large" color={Colores.acento} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="login" />
      <Stack.Screen name="registro" />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    configurarNotificaciones();
  }, []);

  return (
    <SQLiteProvider databaseName="ecoreporte.db" onInit={migrarBaseDeDatos}>
      <SesionProvider>
        <NavegacionRaiz />
      </SesionProvider>
    </SQLiteProvider>
  );
}