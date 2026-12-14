import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Campo } from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { esCorreoValido, validarRequisitosClave } from '@/seguridad/cifrado';

export default function RegistroScreen() {
  const { registrar } = useSesion();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [barrio, setBarrio] = useState('');
  const [clave, setClave] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState('');

  const req = validarRequisitosClave(clave);
  const claveValida = req.longitud && req.mayuscula && req.minuscula && req.numero;

  const manejarRegistro = async () => {
    setError('');
    if (!nombre.trim() || !correo.trim() || !barrio.trim()) {
      setError('Completa todos los campos.');
      return;
    }
    if (!esCorreoValido(correo)) {
      setError('Ingresa un correo electrónico válido (ej. ana@cuenca.ec).');
      return;
    }
    if (!claveValida) {
      setError('La contraseña no cumple con todos los requisitos.');
      return;
    }
    if (clave !== confirmar) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    try {
      await registrar({ nombre, correo, barrio, clave });
    } catch (e: any) {
      setError(e?.message ?? 'No se pudo completar el registro.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo}>Crear cuenta</Text>
      <View style={styles.tarjeta}>
        <Campo etiqueta="Nombre completo" value={nombre} onChangeText={setNombre} placeholder="Ej. Ana Pérez" />
        <Campo
          etiqueta="Correo electrónico"
          value={correo}
          onChangeText={setCorreo}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="ana@cuenca.ec"
        />
        <Campo etiqueta="Barrio o parroquia" value={barrio} onChangeText={setBarrio} placeholder="Ej. El Vecino" />
        <Campo etiqueta="Contraseña" value={clave} onChangeText={setClave} esClave placeholder="Mínimo 8 caracteres" />

        <View style={styles.cajaRequisitos}>
          <Text style={req.longitud ? styles.ok : styles.pendiente}>
            {req.longitud ? '✓' : '•'} Mínimo 8 caracteres
          </Text>
          <Text style={req.mayuscula ? styles.ok : styles.pendiente}>
            {req.mayuscula ? '✓' : '•'} Al menos una mayúscula
          </Text>
          <Text style={req.minuscula ? styles.ok : styles.pendiente}>
            {req.minuscula ? '✓' : '•'} Al menos una minúscula
          </Text>
          <Text style={req.numero ? styles.ok : styles.pendiente}>
            {req.numero ? '✓' : '•'} Al menos un número
          </Text>
        </View>

        <Campo
          etiqueta="Confirmar contraseña"
          value={confirmar}
          onChangeText={setConfirmar}
          esClave
          placeholder="Repite tu contraseña"
        />

        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable style={styles.boton} onPress={manejarRegistro}>
          <Text style={styles.textoBoton}>Registrarme</Text>
        </Pressable>

        <Link href="/login" style={styles.enlace}>
          ¿Ya tienes cuenta? Inicia sesión
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flexGrow: 1, justifyContent: 'center', padding: 20, backgroundColor: Colores.fondo },
  titulo: { fontSize: 24, fontWeight: 'bold', color: Colores.primario, textAlign: 'center', marginBottom: 16 },
  tarjeta: { backgroundColor: '#FFF', padding: 20, borderRadius: 14, elevation: 2 },
  cajaRequisitos: { backgroundColor: '#F8F9FA', padding: 10, borderRadius: 8, marginBottom: 14, gap: 4 },
  ok: { color: '#2E7D32', fontSize: 13, fontWeight: '600' },
  pendiente: { color: '#6C757D', fontSize: 13 },
  error: { color: Colores.peligro, marginBottom: 12, textAlign: 'center', fontWeight: '500' },
  boton: { backgroundColor: Colores.primario, padding: 14, borderRadius: 10, alignItems: 'center' },
  textoBoton: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  enlace: { marginTop: 16, textAlign: 'center', color: Colores.primario, fontWeight: '600' },
});