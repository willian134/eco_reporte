import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/** Configura cómo se muestran las notificaciones cuando la app está abierta */
export function configurarNotificaciones(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/** Pide permiso en el momento justo y dispara la notificación local */
export async function notificarReporteGuardado(
  titulo: string,
  totalPendientes: number
): Promise<void> {
  try {
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync('reportes', {
          name: 'Reportes ambientales',
          importance: Notifications.AndroidImportance.DEFAULT,
        });
      } catch {
        // En Expo Go Android (SDK 53+) se omite el canal nativo para evitar NullPointerException
      }
    }

    const { status: permisoActual } = await Notifications.getPermissionsAsync();
    let estadoFinal = permisoActual;

    if (permisoActual !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      estadoFinal = status;
    }

    // Si el usuario rechaza el permiso, la app sigue funcionando sin error
    if (estadoFinal !== 'granted') return;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'EcoReporte Cuenca · Reporte guardado',
        body: `"${titulo}" fue registrado. Tienes ${totalPendientes} reporte(s) pendiente(s).`,
      },
      trigger: null,
    });
  } catch (error) {
    console.warn('Error al emitir notificación local:', error);
  }
}