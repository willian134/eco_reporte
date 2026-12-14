import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { elegirDeGaleria, tomarFoto, type ResultadoFoto } from '@/nativo/camara';
import { formatoCoordenadas, obtenerUbicacion, type Ubicacion } from '@/nativo/ubicacion';

type Props = {
  fotoUri: string | null;
  onFoto: (uri: string | null) => void;
  ubicacion: Ubicacion | null;
  onUbicacion: (u: Ubicacion | null) => void;
  onError: (mensaje: string) => void;
};

/** Botones para adjuntar foto (cámara o galería) y ubicación GPS a un reporte. */
export function FotoYUbicacion({ fotoUri, onFoto, ubicacion, onUbicacion, onError }: Props) {
  const [buscandoGps, setBuscandoGps] = useState(false);

  async function manejarFoto(accion: () => Promise<ResultadoFoto>) {
    const res = await accion();
    if (!res) return; // El usuario canceló
    if ('error' in res) {
      onError(res.error);
      return;
    }
    onFoto(res.uri);
  }

  async function manejarGps() {
    setBuscandoGps(true);
    const res = await obtenerUbicacion();
    setBuscandoGps(false);

    if ('error' in res) {
      onError(res.error);
      return;
    }
    onUbicacion(res.ubicacion);
  }

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.filaBotones}>
        <Pressable style={estilos.botonNativo} onPress={() => manejarFoto(tomarFoto)}>
          <Text style={estilos.textoBoton}>📷 Cámara</Text>
        </Pressable>

        <Pressable style={estilos.botonNativo} onPress={() => manejarFoto(elegirDeGaleria)}>
          <Text style={estilos.textoBoton}>🖼️ Galería</Text>
        </Pressable>

        <Pressable style={estilos.botonNativo} onPress={manejarGps} disabled={buscandoGps}>
          {buscandoGps ? (
            <ActivityIndicator size="small" color="#2E7D32" />
          ) : (
            <Text style={estilos.textoBoton}>📍 GPS</Text>
          )}
        </Pressable>
      </View>

      {fotoUri && (
        <View style={estilos.previewCaja}>
          <Image source={{ uri: fotoUri }} style={estilos.miniatura} />
          <Pressable onPress={() => onFoto(null)}>
            <Text style={estilos.quitar}>Quitar foto</Text>
          </Pressable>
        </View>
      )}

      {ubicacion && (
        <View style={estilos.gpsCaja}>
          <Text style={estilos.gpsTexto}>📍 {formatoCoordenadas(ubicacion)}</Text>
          <Pressable onPress={() => onUbicacion(null)}>
            <Text style={estilos.quitar}>Quitar</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { marginVertical: 8, gap: 8 },
  filaBotones: { flexDirection: 'row', gap: 8 },
  botonNativo: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C8E6C9',
    backgroundColor: '#F1F8E9',
    alignItems: 'center',
  },
  textoBoton: { fontSize: 13, fontWeight: '600', color: '#1B5E20' },
  previewCaja: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAFAFA',
    padding: 8,
    borderRadius: 8,
  },
  miniatura: { width: 72, height: 54, borderRadius: 8 },
  gpsCaja: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 8,
    borderRadius: 8,
  },
  gpsTexto: { fontSize: 12, color: '#1B5E20', flex: 1 },
  quitar: { fontSize: 12, color: '#C62828', fontWeight: '600', marginLeft: 8 },
});