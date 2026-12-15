import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { MapaReportes } from '@/components/MapaReportes';
import { Colores } from '@/constants/colores';
import { listarReportes, type Reporte } from '@/db/database';
import {
  listarReportesPublicos,
  mensajeDeError,
  type ReportePublico,
} from '@/servicios/reportesNube';

export default function MapaScreen() {
  const db = useSQLiteContext();
  const [reportesNube, setReportesNube] = useState<ReportePublico[]>([]);
  const [reportesLocales, setReportesLocales] = useState<Reporte[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorNube, setErrorNube] = useState<string | null>(null);

  const cargarTodo = useCallback(async () => {
    setCargando(true);
    setErrorNube(null);

    const locales = await listarReportes(db);
    setReportesLocales(locales);

    try {
      const publicos = await listarReportesPublicos();
      setReportesNube(publicos);
    } catch (err) {
      setErrorNube(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargarTodo();
    }, [cargarTodo])
  );

  return (
    <View style={styles.contenedor}>
      <View style={styles.barraSuperior}>
        <Text style={styles.titulo}>Mapa Comunitario · Cuenca</Text>
        <Pressable onPress={cargarTodo} style={styles.btnRecargar}>
          <Text style={styles.textoRecargar}>↻ Actualizar</Text>
        </Pressable>
      </View>

      {errorNube && (
        <View style={styles.avisoError}>
          <Text style={styles.textoError}>{errorNube}</Text>
        </View>
      )}

      {cargando ? (
        <View style={styles.centrado}>
          <ActivityIndicator size="large" color={Colores.primario} />
          <Text style={styles.textoCargando}>Cargando reportes...</Text>
        </View>
      ) : (
        <MapaReportes
          reportesNube={reportesNube}
          reportesLocales={reportesLocales}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: Colores.fondo },
  barraSuperior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colores.borde,
  },
  titulo: { fontSize: 15, fontWeight: 'bold', color: Colores.primario },
  btnRecargar: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  textoRecargar: { color: Colores.primario, fontSize: 12, fontWeight: '600' },
  avisoError: {
    backgroundColor: '#FFF3CD',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  textoError: { fontSize: 12, color: '#856404' },
  centrado: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  textoCargando: { fontSize: 13, color: Colores.textoSecundario },
});