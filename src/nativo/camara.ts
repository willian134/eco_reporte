import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

export type ResultadoFoto = { uri: string } | { error: string } | null;

const OPCIONES: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [4, 3],
  quality: 0.6,
};

/** Abre la cámara. Pide permiso la primera vez. */
export async function tomarFoto(): Promise<ResultadoFoto> {
  const permiso = await ImagePicker.requestCameraPermissionsAsync();
  if (!permiso.granted) {
    return { error: 'Sin permiso de cámara. Actívalo en Ajustes > Aplicaciones.' };
  }
  const resultado = await ImagePicker.launchCameraAsync(OPCIONES);
  if (resultado.canceled || !resultado.assets?.[0]) return null;
  return { uri: resultado.assets[0].uri };
}

/** Abre la galería. Pide permiso la primera vez. */
export async function elegirDeGaleria(): Promise<ResultadoFoto> {
  const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted) {
    return { error: 'Sin permiso de galería. Actívalo en Ajustes > Aplicaciones.' };
  }
  const resultado = await ImagePicker.launchImageLibraryAsync(OPCIONES);
  if (resultado.canceled || !resultado.assets?.[0]) return null;
  return { uri: resultado.assets[0].uri };
}

/** Copia la foto temporal a una carpeta permanente dentro de la app */
export function guardarFotoPermanente(uriTemporal: string): string {
  const carpeta = new Directory(Paths.document, 'fotos_reportes');
  if (!carpeta.exists) {
    carpeta.create();
  }
  const nombreArchivo = `reporte_${Date.now()}.jpg`;
  const archivoOrigen = new File(uriTemporal);
  const archivoDestino = new File(carpeta, nombreArchivo);
  archivoOrigen.copy(archivoDestino);
  return archivoDestino.uri;
}

/** Elimina la foto física al borrar un reporte */
export function borrarFoto(uri: string | null | undefined): void {
  if (!uri) return;
  try {
    const archivo = new File(uri);
    if (archivo.exists) {
      archivo.delete();
    }
  } catch {
    // Si el archivo ya no existe, ignoramos el error
  }
}