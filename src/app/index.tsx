import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  alternarResuelto,
  crearReporte,
  eliminarReporte,
  listarReportesPorCategoria,
  type Reporte,
} from '@/db/database';
import { obtenerPerfil } from '@/storage/perfil';

const CATEGORIAS = ['Basura', 'Agua', 'Árboles', 'Ruido'];
const FILTROS = ['Todas', ...CATEGORIAS];

export default function ReportesScreen() {
  const db = useSQLiteContext();
  const router = useRouter();

  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);
  const [barrio, setBarrio] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('Todas');

  const cargarDatos = useCallback(async () => {
    const lista = await listarReportesPorCategoria(db, filtroActivo);
    setReportes(lista);

    const perfil = await obtenerPerfil();
    if (perfil.barrio && !barrio) {
      setBarrio(perfil.barrio);
    }
  }, [db, filtroActivo, barrio]);

  useFocusEffect(
    useCallback(() => {
      cargarDatos();
    }, [cargarDatos])
  );

  const manejarCrear = async () => {
    if (titulo.trim().length < 3) {
      Alert.alert('Falta descripción', 'Escribe un título de al menos 3 caracteres.');
      return;
    }
    if (barrio.trim().length === 0) {
      Alert.alert('Falta ubicación', 'Indica el barrio o sector del reporte.');
      return;
    }

    await crearReporte(db, { titulo, categoria, barrio });
    setTitulo('');
    await cargarDatos();
  };

  const manejarAlternar = async (item: Reporte) => {
    await alternarResuelto(db, item.id, item.resuelto);
    await cargarDatos();
  };

  const manejarEliminar = (id: number) => {
    Alert.alert('Eliminar reporte', '¿Seguro que deseas borrar este reporte?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await eliminarReporte(db, id);
          await cargarDatos();
        },
      },
    ]);
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.formulario}>
        <Text style={styles.tituloSeccion}>Nuevo reporte ambiental</Text>

        <TextInput
          style={styles.input}
          placeholder="¿Qué ocurre? (Ej. Acumulación de basura en esquina)"
          value={titulo}
          onChangeText={setTitulo}
        />

        <TextInput
          style={styles.input}
          placeholder="Barrio o sector"
          value={barrio}
          onChangeText={setBarrio}
        />

        <View style={styles.filaCategorias}>
          {CATEGORIAS.map((cat) => {
            const activa = categoria === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setCategoria(cat)}
                style={[styles.chip, activa && styles.chipActivo]}
              >
                <Text style={[styles.textoChip, activa && styles.textoChipActivo]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable style={styles.botonAgregar} onPress={manejarCrear}>
          <Text style={styles.textoBoton}>Guardar reporte</Text>
        </Pressable>
      </View>

      <View style={styles.barraFiltro}>
        <Text style={styles.etiquetaFiltro}>Filtrar por:</Text>
        <View style={styles.filaFiltros}>
          {FILTROS.map((f) => {
            const seleccionado = filtroActivo === f;
            return (
              <Pressable
                key={f}
                onPress={() => setFiltroActivo(f)}
                style={[styles.chipFiltro, seleccionado && styles.chipFiltroActivo]}
              >
                <Text
                  style={[
                    styles.textoChipFiltro,
                    seleccionado && styles.textoChipFiltroActivo,
                  ]}
                >
                  {f}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={reportes}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          <Text style={styles.vacio}>
            No hay reportes registrados en esta categoría.
          </Text>
        }
        renderItem={({ item }) => {
          const estaResuelto = item.resuelto === 1;
          return (
            <View style={[styles.tarjeta, estaResuelto && styles.tarjetaResuelta]}>
              <Pressable
                style={styles.infoTarjeta}
                onPress={() => router.push(`/reporte/${item.id}` as any)}
              >
                <View style={styles.encabezadoTarjeta}>
                  <Text style={styles.badgeCategoria}>{item.categoria}</Text>
                  <Text style={styles.textoBarrio}>📍 {item.barrio}</Text>
                </View>

                <Text style={[styles.tituloReporte, estaResuelto && styles.textoTachado]}>
                  {item.titulo}
                </Text>

                <Text style={styles.fecha}>
                  {new Date(item.creado_en).toLocaleDateString()} · Toca para ver detalle
                </Text>
              </Pressable>

              <View style={styles.acciones}>
                <Pressable
                  onPress={() => manejarAlternar(item)}
                  style={[
                    styles.botonEstado,
                    estaResuelto ? styles.estadoResuelto : styles.estadoPendiente,
                  ]}
                >
                  <Text style={styles.textoEstado}>
                    {estaResuelto ? '✔ Resuelto' : 'Pendiente'}
                  </Text>
                </Pressable>

                <Pressable onPress={() => manejarEliminar(item.id)}>
                  <Text style={styles.botonBorrar}>🗑️</Text>
                </Pressable>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F4F6F8',
  },
  formulario: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tituloSeccion: {
    fontSize: 16,
    fontWeight: '700',
    color: '#11181C',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    marginBottom: 10,
    backgroundColor: '#F9FAFB',
  },
  filaCategorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
  },
  chipActivo: {
    backgroundColor: '#2E7D32',
  },
  textoChip: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  textoChipActivo: {
    color: '#FFFFFF',
  },
  botonAgregar: {
    backgroundColor: '#2E7D32',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBoton: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  barraFiltro: {
    backgroundColor: '#EEF2F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#D1D5DB',
  },
  etiquetaFiltro: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
    marginBottom: 6,
  },
  filaFiltros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chipFiltro: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  chipFiltroActivo: {
    backgroundColor: '#1B5E20',
    borderColor: '#1B5E20',
  },
  textoChipFiltro: {
    fontSize: 12,
    color: '#374151',
  },
  textoChipFiltroActivo: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  lista: {
    padding: 16,
    gap: 12,
  },
  vacio: {
    textAlign: 'center',
    color: '#687076',
    marginTop: 32,
    fontSize: 14,
  },
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#2E7D32',
    elevation: 1,
  },
  tarjetaResuelta: {
    opacity: 0.7,
    borderLeftColor: '#9CA3AF',
  },
  infoTarjeta: {
    flex: 1,
    paddingRight: 10,
  },
  encabezadoTarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  badgeCategoria: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2E7D32',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  textoBarrio: {
    fontSize: 12,
    color: '#687076',
  },
  tituloReporte: {
    fontSize: 15,
    fontWeight: '600',
    color: '#11181C',
    marginBottom: 4,
  },
  textoTachado: {
    textDecorationLine: 'line-through',
    color: '#687076',
  },
  fecha: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  acciones: {
    alignItems: 'flex-end',
    gap: 10,
  },
  botonEstado: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  estadoPendiente: {
    backgroundColor: '#FEF3C7',
  },
  estadoResuelto: {
    backgroundColor: '#D1FAE5',
  },
  textoEstado: {
    fontSize: 12,
    fontWeight: '600',
    color: '#11181C',
  },
  botonBorrar: {
    fontSize: 18,
  },
});