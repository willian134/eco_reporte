import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';
import type { Reporte } from '@/db/database';

type Props = {
  reporte: Reporte;
  esDueno: boolean;
  publicando?: boolean;
  onAlternar: (item: Reporte) => void;
  onEliminar: (item: Reporte) => void;
  onPublicar: (item: Reporte) => void;
};

export function ReporteItem({
  reporte,
  esDueno,
  publicando = false,
  onAlternar,
  onEliminar,
  onPublicar,
}: Props) {
  const tieneCoordenadas = reporte.latitud !== null && reporte.longitud !== null;
  const yaPublicado = reporte.remoto_id !== null;

  return (
    <View style={styles.tarjetaReporte}>
      <View style={styles.filaSuperior}>
        {reporte.foto_uri && (
          <Image source={{ uri: reporte.foto_uri }} style={styles.foto} />
        )}

        <View style={{ flex: 1 }}>
          <Text style={[styles.tituloReporte, reporte.resuelto === 1 && styles.tachado]}>
            {reporte.titulo}
          </Text>
          <Text style={styles.meta}>
            {reporte.categoria} • {reporte.barrio_gps || reporte.barrio}
          </Text>
          {tieneCoordenadas && (
            <Text style={styles.coordenadas}>
              📍 {reporte.latitud!.toFixed(5)}, {reporte.longitud!.toFixed(5)}
            </Text>
          )}
          {yaPublicado && (
            <View style={styles.badgePublicado}>
              <Text style={styles.textoBadge}>☁️ Publicado (#{reporte.remoto_id})</Text>
            </View>
          )}
        </View>
      </View>

      {esDueno && (
        <View style={styles.acciones}>
          <Pressable onPress={() => onAlternar(reporte)} style={styles.btnEstado}>
            <Text style={styles.textoAccion}>
              {reporte.resuelto === 1 ? '✓ Resuelto' : 'Pendiente'}
            </Text>
          </Pressable>

          {!yaPublicado && (
            <Pressable
              onPress={() => onPublicar(reporte)}
              disabled={publicando}
              style={[styles.btnPublicar, publicando && styles.btnDeshabilitado]}
            >
              {publicando ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={styles.textoPublicar}>☁️ Publicar</Text>
              )}
            </Pressable>
          )}

          <Pressable onPress={() => onEliminar(reporte)} style={styles.btnBorrar}>
            <Text style={styles.textoBorrar}>Borrar</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjetaReporte: {
    backgroundColor: '#FFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 1,
    gap: 10,
  },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  foto: {
    width: 58,
    height: 58,
    borderRadius: 8,
  },
  tituloReporte: { fontSize: 15, fontWeight: '600', color: Colores.texto },
  tachado: { textDecorationLine: 'line-through', color: '#8D99AE' },
  meta: { fontSize: 12, color: Colores.textoSecundario, marginTop: 4 },
  coordenadas: { fontSize: 11, color: Colores.primario, marginTop: 3 },
  badgePublicado: {
    alignSelf: 'flex-start',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 5,
  },
  textoBadge: { fontSize: 11, color: '#0D47A1', fontWeight: '600' },
  acciones: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F3F5',
    paddingTop: 8,
  },
  btnEstado: { backgroundColor: '#E8F5E9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  textoAccion: { color: Colores.primario, fontSize: 12, fontWeight: '600' },
  btnPublicar: { backgroundColor: '#1565C0', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  btnDeshabilitado: { opacity: 0.6 },
  textoPublicar: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  btnBorrar: { backgroundColor: '#FFEBEE', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  textoBorrar: { color: Colores.peligro, fontSize: 12, fontWeight: '600' },
});