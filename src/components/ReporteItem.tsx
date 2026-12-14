import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';
import type { Reporte } from '@/db/database';

type Props = {
  reporte: Reporte;
  esDueno: boolean;
  onAlternar: (item: Reporte) => void;
  onEliminar: (item: Reporte) => void;
};

export function ReporteItem({ reporte, esDueno, onAlternar, onEliminar }: Props) {
  const tieneCoordenadas = reporte.latitud !== null && reporte.longitud !== null;

  return (
    <View style={styles.tarjetaReporte}>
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
      </View>

      {esDueno && (
        <View style={styles.acciones}>
          <Pressable onPress={() => onAlternar(reporte)} style={styles.btnEstado}>
            <Text style={styles.textoAccion}>
              {reporte.resuelto === 1 ? '✓ Resuelto' : 'Pendiente'}
            </Text>
          </Pressable>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 1,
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
  acciones: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnEstado: { backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6 },
  textoAccion: { color: Colores.primario, fontSize: 12, fontWeight: '600' },
  btnBorrar: { backgroundColor: '#FFEBEE', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6 },
  textoBorrar: { color: Colores.peligro, fontSize: 12, fontWeight: '600' },
});