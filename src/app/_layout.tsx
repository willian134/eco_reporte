import { Tabs } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { Text } from 'react-native';

import { migrarBaseDeDatos } from '@/db/database';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="ecoreporte.db" onInit={migrarBaseDeDatos}>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: '#2E7D32' },
          headerTintColor: '#FFFFFF',
          tabBarActiveTintColor: '#2E7D32',
          tabBarInactiveTintColor: '#687076',
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Reportes',
            tabBarIcon: () => <Text>📋</Text>,
          }}
        />
        <Tabs.Screen
          name="perfil"
          options={{
            title: 'Mi perfil',
            tabBarIcon: () => <Text>👤</Text>,
          }}
        />
      </Tabs>
    </SQLiteProvider>
  );
}