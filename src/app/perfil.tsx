// src/app/perfil.tsx
import { useEffect, useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import {
    borrarPerfil,
    guardarPerfil,
    obtenerPerfil,
    PERFIL_VACIO,
    validarPerfil,
    type Perfil,
} from '@/storage/perfil';

export default function PerfilScreen() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_VACIO);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    obtenerPerfil().then((datos) => {
      setPerfil(datos);
      setCargando(false);
    });
  }, []);

  const manejarGuardar = async () => {
    const error = validarPerfil(perfil);
    if (error) {
      Alert.alert('Datos incompletos', error);
      return;
    }
    await guardarPerfil(perfil);
    Alert.alert('Guardado', 'Tu perfil se guardó correctamente.');
  };

  const manejarBorrar = async () => {
    await borrarPerfil();
    setPerfil(PERFIL_VACIO);
    Alert.alert('Borrado', 'Se eliminaron los datos del perfil.');
  };

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <Text>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.subtitulo}>
        Estos datos se guardan localmente en tu dispositivo con AsyncStorage.
      </Text>

      <Text style={styles.etiqueta}>Nombre completo *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej. Willian Pérez"
        value={perfil.nombre}
        onChangeText={(nombre) => setPerfil({ ...perfil, nombre })}
      />

      <Text style={styles.etiqueta}>Barrio / Sector</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej. El Vecino"
        value={perfil.barrio}
        onChangeText={(barrio) => setPerfil({ ...perfil, barrio })}
      />

      <Text style={styles.etiqueta}>Correo electrónico</Text>
      <TextInput
        style={styles.input}
        placeholder="correo@ejemplo.com"
        keyboardType="email-address"
        autoCapitalize="none"
        value={perfil.correo}
        onChangeText={(correo) => setPerfil({ ...perfil, correo })}
      />

      <Pressable style={styles.botonGuardar} onPress={manejarGuardar}>
        <Text style={styles.textoBoton}>Guardar perfil</Text>
      </Pressable>

      <Pressable style={styles.botonBorrar} onPress={manejarBorrar}>
        <Text style={styles.textoBotonBorrar}>Borrar datos</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  contenedor: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    flexGrow: 1,
  },
  subtitulo: {
    fontSize: 14,
    color: '#687076',
    marginBottom: 20,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: '#11181C',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 16,
    backgroundColor: '#F9FAFB',
  },
  botonGuardar: {
    backgroundColor: '#2E7D32',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  textoBoton: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  botonBorrar: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  textoBotonBorrar: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: '600',
  },
});