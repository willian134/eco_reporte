import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { Colores } from '@/constants/colores';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colores.primario },
        headerTintColor: '#FFFFFF',
        tabBarActiveTintColor: Colores.primario,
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
        name="mapa"
        options={{
          title: 'Mapa',
          tabBarIcon: () => <Text>🗺️</Text>,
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
  );
}