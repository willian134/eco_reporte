import { Tabs } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { Text } from 'react-native';

import { migrarBaseDeDatos } from '@/db/database';

// Constante local dentro del mismo archivo (no requiere crear archivos externos)
const COLOR_PRIMARIO = '#2E7D32';
const COLOR_TEXTO_SUAVE = '#757575';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="ecoreporte.db" onInit={migrarBaseDeDatos}>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: COLOR_PRIMARIO },
          headerTintColor: '#FFFFFF',
          tabBarActiveTintColor: COLOR_PRIMARIO,
          tabBarInactiveTintColor: COLOR_TEXTO_SUAVE,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Reportes',
            tabBarIcon: () => <Text style={{ fontSize: 20 }}>📋</Text>,
          }}
        />
        <Tabs.Screen
          name="perfil"
          options={{
            title: 'Mi perfil',
            tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text>,
          }}
        />
      </Tabs>
    </SQLiteProvider>
  );
}