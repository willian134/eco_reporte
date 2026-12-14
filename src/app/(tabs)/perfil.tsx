import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';

export default function PerfilScreen() {
  const { usuario, cerrarSesion } = useSesion();

  if (!usuario) return null;

  return (
    <View style={styles.contenedor}>
      <View style={styles.tarjeta}>
        <Text style={styles.saludo}>Hola, {usuario.nombre}</Text>
        <Text style={styles.dato}>Correo: {usuario.correo}</Text>
        <Text style={styles.dato}>Barrio: {usuario.barrio}</Text>

        <Pressable style={styles.botonCerrar} onPress={cerrarSesion}>
          <Text style={styles.textoCerrar}>Cerrar sesión</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 20, backgroundColor: Colores.fondo },
  tarjeta: { backgroundColor: '#FFF', padding: 20, borderRadius: 14, elevation: 2 },
  saludo: { fontSize: 22, fontWeight: 'bold', color: Colores.primario, marginBottom: 12 },
  dato: { fontSize: 15, color: Colores.texto, marginBottom: 8 },
  botonCerrar: {
    marginTop: 20,
    backgroundColor: Colores.peligro,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoCerrar: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
});