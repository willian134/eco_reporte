import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';

import { Colores } from '@/constants/colores';
import type { Reporte } from '@/db/database';
import type { ReportePublico } from '@/servicios/reportesNube';

const REGION_CUENCA: Region = {
  latitude: -2.9001,
  longitude: -79.0059,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06,
};

function colorPorCategoria(categoria: string): string {
  const c = categoria.toLowerCase();
  if (c === 'basura') return '#E53935';
  if (c === 'agua') return '#1E88E5';
  if (c.includes('verde')) return '#2E7D32';
  return '#FB8C00';
}

type Props = {
  reportesNube: ReportePublico[];
  reportesLocales: Reporte[];
};

export function MapaReportes({ reportesNube, reportesLocales }: Props) {
  const localesConGps = reportesLocales.filter(
    (r) => r.latitud !== null && r.longitud !== null && r.remoto_id === null
  );

  return (
    <View style={styles.contenedor}>
      <MapView style={styles.mapa} initialRegion={REGION_CUENCA}>
        {reportesNube.map((r) => (
          <Marker
            key={`nube-${r.id}`}
            coordinate={{ latitude: r.latitud, longitude: r.longitud }}
            title={`☁️ ${r.titulo}`}
            description={`${r.categoria} • ${r.barrio}`}
            pinColor={colorPorCategoria(r.categoria)}
          />
        ))}

        {localesConGps.map((r) => (
          <Marker
            key={`local-${r.id}`}
            coordinate={{ latitude: r.latitud!, longitude: r.longitud! }}
            title={`📱 ${r.titulo} (Solo local)`}
            description={`${r.categoria} • ${r.barrio}`}
            pinColor="#6C757D"
          />
        ))}
      </MapView>

      <View style={styles.leyenda}>
        <Text style={styles.textoLeyenda}>
          ☁️ Comunidad: {reportesNube.length}  |  📱 Locales sin subir: {localesConGps.length}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: Colores.fondo },
  mapa: { flex: 1 },
  leyenda: {
    backgroundColor: '#FFF',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderTopWidth: 1,
    borderTopColor: Colores.borde,
  },
  textoLeyenda: { fontSize: 12, color: Colores.texto, textAlign: 'center', fontWeight: '600' },
});