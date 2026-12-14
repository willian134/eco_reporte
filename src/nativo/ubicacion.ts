import * as Location from 'expo-location';

export type Ubicacion = { latitud: number; longitud: number; barrio: string | null };
export type ResultadoUbicacion = { ubicacion: Ubicacion } | { error: string };

/** Pide permiso y lee la posición actual con el GPS. */
export async function obtenerUbicacion(): Promise<ResultadoUbicacion> {
  const permiso = await Location.requestForegroundPermissionsAsync();
  if (permiso.status !== 'granted') {
    return { error: 'Sin permiso de ubicación. Actívalo en Ajustes > Aplicaciones.' };
  }

  try {
    const posicion = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const { latitude: latitud, longitude: longitud } = posicion.coords;
    return {
      ubicacion: {
        latitud,
        longitud,
        barrio: await barrioAproximado(latitud, longitud),
      },
    };
  } catch {
    return { error: 'No se pudo leer el GPS. ¿Está activada la ubicación del teléfono?' };
  }
}

async function barrioAproximado(latitud: number, longitud: number): Promise<string | null> {
  try {
    const lugares = await Location.reverseGeocodeAsync({ latitude: latitud, longitude: longitud });
    const lugar = lugares[0];
    return lugar?.district || lugar?.subregion || lugar?.street || null;
  } catch {
    return null;
  }
}

export function formatoCoordenadas(u: Ubicacion): string {
  const coords = `${u.latitud.toFixed(5)}, ${u.longitud.toFixed(5)}`;
  return u.barrio ? `${u.barrio} (${coords})` : coords;
}