import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import {
    Alert,
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { FotoYUbicacion } from '@/components/FotoYUbicacion';
import { ReporteItem } from '@/components/ReporteItem';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import {
    alternarResuelto,
    contarPendientes,
    crearReporte,
    eliminarReporte,
    listarReportesPorCategoria,
    marcarPublicado,
    type Reporte,
} from '@/db/database';
import { borrarFoto, guardarFotoPermanente } from '@/nativo/camara';
import { notificarReporteGuardado } from '@/nativo/notificaciones';
import type { Ubicacion } from '@/nativo/ubicacion';
import { mensajeDeError, publicarReporte } from '@/servicios/reportesNube';

const CATEGORIAS = ['Todas', 'Basura', 'Agua', 'Áreas verdes', 'Ruido'];

export default function ReportesScreen() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();

  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [filtro, setFiltro] = useState('Todas');
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('Basura');
  const [barrio, setBarrio] = useState(usuario?.barrio ?? '');
  const [publicandoId, setPublicandoId] = useState<number | null>(null);

  // Estados nativos (Semana 9)
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(null);

  const cargarReportes = useCallback(async () => {
    const lista = await listarReportesPorCategoria(db, filtro);
    setReportes(lista);
  }, [db, filtro]);

  useFocusEffect(
    useCallback(() => {
      if (usuario?.barrio && !barrio) {
        setBarrio(usuario.barrio);
      }
      cargarReportes();
    }, [cargarReportes, usuario])
  );

  const manejarGuardar = async () => {
    if (!usuario) return;
    const barrioFinal = barrio.trim() || ubicacion?.barrio || '';
    if (!titulo.trim() || !barrioFinal) {
      Alert.alert('Campos requeridos', 'Ingresa descripción y barrio.');
      return;
    }

    const tituloGuardado = titulo.trim();

    // 1. Copiar la foto a una carpeta permanente
    const fotoGuardada = fotoUri ? guardarFotoPermanente(fotoUri) : null;

    // 2. Guardar en SQLite (ruta de foto y coordenadas)
    await crearReporte(db, {
      titulo: tituloGuardado,
      categoria,
      barrio: barrioFinal,
      usuarioId: usuario.id,
      fotoUri: fotoGuardada,
      latitud: ubicacion?.latitud ?? null,
      longitud: ubicacion?.longitud ?? null,
      barrioGps: ubicacion?.barrio ?? null,
    });

    // 3. Notificar
    await notificarReporteGuardado(
      tituloGuardado,
      await contarPendientes(db, usuario.id)
    );

    setTitulo('');
    setFotoUri(null);
    setUbicacion(null);
    await cargarReportes();
  };

  const manejarAlternar = async (item: Reporte) => {
    if (!usuario || item.usuario_id !== usuario.id) return;
    await alternarResuelto(db, item.id, item.resuelto, usuario.id);
    await cargarReportes();
  };

  const manejarEliminar = async (item: Reporte) => {
    if (!usuario || item.usuario_id !== usuario.id) return;
    borrarFoto(item.foto_uri);
    await eliminarReporte(db, item.id, usuario.id);
    await cargarReportes();
  };

  const manejarPublicar = async (item: Reporte) => {
    if (!usuario || item.usuario_id !== usuario.id) return;
    if (item.latitud == null || item.longitud == null) {
      Alert.alert(
        'Falta ubicación GPS',
        'Para publicar un reporte en el mapa comunitario debes capturarlo con GPS.'
      );
      return;
    }

    try {
      setPublicandoId(item.id);
      const remotoId = await publicarReporte(item);
      await marcarPublicado(db, item.id, remotoId);
      await cargarReportes();
      Alert.alert('¡Publicado!', `Reporte compartido en la comunidad (#${remotoId}).`);
    } catch (err) {
      Alert.alert('No se pudo publicar', mensajeDeError(err));
    } finally {
      setPublicandoId(null);
    }
  };

  return (
    <FlatList
      data={reportes}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.contenedor}
      renderItem={({ item }) => (
        <ReporteItem
          reporte={item}
          esDueno={Boolean(usuario && item.usuario_id === usuario.id)}
          publicando={publicandoId === item.id}
          onAlternar={manejarAlternar}
          onEliminar={manejarEliminar}
          onPublicar={manejarPublicar}
        />
      )}
      ListHeaderComponent={
        <View>
          <View style={styles.formulario}>
            <Text style={styles.subtitulo}>Nuevo reporte ({usuario?.nombre})</Text>
            <TextInput
              style={styles.input}
              placeholder="¿Qué problema ambiental ocurre?"
              value={titulo}
              onChangeText={setTitulo}
            />
            <TextInput
              style={styles.input}
              placeholder="Barrio o sector"
              value={barrio}
              onChangeText={setBarrio}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filaChips}>
              {CATEGORIAS.filter((c) => c !== 'Todas').map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setCategoria(cat)}
                  style={[styles.chip, categoria === cat && styles.chipActivo]}
                >
                  <Text style={[styles.textoChip, categoria === cat && styles.textoChipActivo]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <FotoYUbicacion
              fotoUri={fotoUri}
              onFoto={setFotoUri}
              ubicacion={ubicacion}
              onUbicacion={setUbicacion}
              onError={(msg) => Alert.alert('Permiso / Hardware', msg)}
            />

            <Pressable style={styles.botonGuardar} onPress={manejarGuardar}>
              <Text style={styles.textoBoton}>Registrar reporte</Text>
            </Pressable>
          </View>

          <View style={styles.barraFiltro}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {CATEGORIAS.map((cat) => (
                <Pressable
                  key={cat}
                  onPress={() => setFiltro(cat)}
                  style={[styles.chipFiltro, filtro === cat && styles.chipFiltroActivo]}
                >
                  <Text style={[styles.textoChip, filtro === cat && styles.textoChipActivo]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  contenedor: { flexGrow: 1, backgroundColor: Colores.fondo, padding: 14, paddingBottom: 24 },
  formulario: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, marginBottom: 12, elevation: 2 },
  subtitulo: { fontWeight: 'bold', fontSize: 15, color: Colores.primario, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    backgroundColor: '#FFF',
  },
  filaChips: { flexDirection: 'row', marginBottom: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#E9ECEF', marginRight: 8 },
  chipActivo: { backgroundColor: Colores.primario },
  textoChip: { fontSize: 13, color: Colores.texto },
  textoChipActivo: { color: '#FFF', fontWeight: 'bold' },
  botonGuardar: { backgroundColor: Colores.primario, padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  textoBoton: { color: '#FFF', fontWeight: 'bold' },
  barraFiltro: { marginBottom: 10 },
  chipFiltro: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#DEE2E6', marginRight: 8 },
  chipFiltroActivo: { backgroundColor: '#1B4332' },
});