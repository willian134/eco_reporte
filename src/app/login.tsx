import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Campo } from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { esCorreoValido } from '@/seguridad/cifrado';

export default function LoginScreen() {
  const { iniciarSesion } = useSesion();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [segundosBloqueo, setSegundosBloqueo] = useState(0);

  useEffect(() => {
    if (segundosBloqueo <= 0) return;
    const timer = setInterval(() => {
      setSegundosBloqueo((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [segundosBloqueo]);

  const manejarLogin = async () => {
    setError('');
    if (!correo.trim() || !clave) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }
    if (!esCorreoValido(correo)) {
      setError('El formato del correo electrónico no es válido.');
      return;
    }
    try {
      await iniciarSesion(correo, clave);
    } catch (e: any) {
      const msg: string = e?.message ?? 'Error al iniciar sesión.';
      if (msg.startsWith('BLOQUEADO:')) {
        const seg = parseInt(msg.split(':')[1], 10) || 30;
        setSegundosBloqueo(seg);
        setError('');
      } else {
        setError(msg);
      }
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo}>EcoReporte Cuenca</Text>
      <Text style={styles.subtitulo}>Inicia sesión para gestionar reportes ambientales</Text>

      <View style={styles.tarjeta}>
        <Campo
          etiqueta="Correo electrónico"
          value={correo}
          onChangeText={setCorreo}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="ciudadano@cuenca.ec"
        />
        <Campo
          etiqueta="Contraseña"
          value={clave}
          onChangeText={setClave}
          esClave
          placeholder="Tu contraseña"
        />

        {segundosBloqueo > 0 && (
          <View style={styles.alertaBloqueo}>
            <Text style={styles.textoBloqueo}>
              Demasiados intentos fallidos. Intenta de nuevo en {segundosBloqueo}s.
            </Text>
          </View>
        )}

        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable
          style={[styles.boton, segundosBloqueo > 0 && styles.botonDeshabilitado]}
          onPress={manejarLogin}
          disabled={segundosBloqueo > 0}
        >
          <Text style={styles.textoBoton}>Entrar</Text>
        </Pressable>

        <Link href="/registro" style={styles.enlace}>
          ¿No tienes cuenta? Regístrate aquí
        </Link>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flexGrow: 1, justifyContent: 'center', padding: 20, backgroundColor: Colores.fondo },
  titulo: { fontSize: 26, fontWeight: 'bold', color: Colores.primario, textAlign: 'center' },
  subtitulo: { fontSize: 14, color: Colores.textoSecundario, textAlign: 'center', marginBottom: 24, marginTop: 4 },
  tarjeta: { backgroundColor: '#FFF', padding: 20, borderRadius: 14, elevation: 2 },
  alertaBloqueo: { backgroundColor: '#FFEBEE', padding: 10, borderRadius: 8, marginBottom: 12 },
  textoBloqueo: { color: Colores.peligro, fontWeight: '600', textAlign: 'center' },
  error: { color: Colores.peligro, marginBottom: 12, textAlign: 'center', fontWeight: '500' },
  boton: { backgroundColor: Colores.primario, padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 4 },
  botonDeshabilitado: { opacity: 0.5 },
  textoBoton: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  enlace: { marginTop: 16, textAlign: 'center', color: Colores.primario, fontWeight: '600' },
});