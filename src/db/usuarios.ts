import type { SQLiteDatabase } from 'expo-sqlite';
import { calcularHashClave, generarSal, generarToken } from '@/seguridad/cifrado';

export type Usuario = {
  id: number;
  nombre: string;
  correo: string;
  barrio: string;
};

type FilaUsuario = Usuario & {
  hash_clave: string;
  sal: string;
  intentos_fallidos: number;
  bloqueado_hasta: number;
};

const MAX_INTENTOS = 3;
const TIEMPO_BLOQUEO_MS = 30 * 1000; // 30 segundos

export async function registrarUsuario(
  db: SQLiteDatabase,
  datos: { nombre: string; correo: string; barrio: string; clave: string }
): Promise<{ usuario: Usuario; token: string }> {
  const correoLimpio = datos.correo.trim().toLowerCase();
  const existente = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM usuarios WHERE correo = ?',
    [correoLimpio]
  );

  if (existente) {
    throw new Error('Ya existe una cuenta registrada con ese correo.');
  }

  const sal = generarSal();
  const hashClave = await calcularHashClave(datos.clave, sal);
  const ahora = new Date().toISOString();

  const res = await db.runAsync(
    'INSERT INTO usuarios (nombre, correo, barrio, hash_clave, sal, creado_en) VALUES (?, ?, ?, ?, ?, ?)',
    [datos.nombre.trim(), correoLimpio, datos.barrio.trim(), hashClave, sal, ahora]
  );

  const usuario: Usuario = {
    id: res.lastInsertRowId,
    nombre: datos.nombre.trim(),
    correo: correoLimpio,
    barrio: datos.barrio.trim(),
  };

  const token = generarToken();
  await db.runAsync(
    'INSERT INTO sesiones (token, usuario_id, creado_en) VALUES (?, ?, ?)',
    [token, usuario.id, ahora]
  );

  return { usuario, token };
}

export async function iniciarSesionUsuario(
  db: SQLiteDatabase,
  correo: string,
  clave: string
): Promise<{ usuario: Usuario; token: string }> {
  const correoLimpio = correo.trim().toLowerCase();
  const fila = await db.getFirstAsync<FilaUsuario>(
    'SELECT * FROM usuarios WHERE correo = ?',
    [correoLimpio]
  );

  // Mensaje genérico para no revelar si el correo existe o no
  if (!fila) {
    throw new Error('Credenciales incorrectas.');
  }

  const ahoraMs = Date.now();
  if (fila.bloqueado_hasta > ahoraMs) {
    const segundos = Math.ceil((fila.bloqueado_hasta - ahoraMs) / 1000);
    throw new Error(`BLOQUEADO:${segundos}`);
  }

  const hashIngresado = await calcularHashClave(clave, fila.sal);

  if (hashIngresado !== fila.hash_clave) {
    const nuevosIntentos = fila.intentos_fallidos + 1;
    if (nuevosIntentos >= MAX_INTENTOS) {
      const hasta = ahoraMs + TIEMPO_BLOQUEO_MS;
      await db.runAsync(
        'UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = ? WHERE id = ?',
        [hasta, fila.id]
      );
      throw new Error(`BLOQUEADO:${TIEMPO_BLOQUEO_MS / 1000}`);
    } else {
      await db.runAsync(
        'UPDATE usuarios SET intentos_fallidos = ? WHERE id = ?',
        [nuevosIntentos, fila.id]
      );
      throw new Error('Credenciales incorrectas.');
    }
  }

  // Reinicia intentos fallidos al entrar correctamente
  await db.runAsync(
    'UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = 0 WHERE id = ?',
    [fila.id]
  );

  const token = generarToken();
  await db.runAsync(
    'INSERT INTO sesiones (token, usuario_id, creado_en) VALUES (?, ?, ?)',
    [token, fila.id, new Date().toISOString()]
  );

  return {
    usuario: {
      id: fila.id,
      nombre: fila.nombre,
      correo: fila.correo,
      barrio: fila.barrio,
    },
    token,
  };
}

export async function obtenerUsuarioPorToken(
  db: SQLiteDatabase,
  token: string
): Promise<Usuario | null> {
  return await db.getFirstAsync<Usuario>(
    `SELECT u.id, u.nombre, u.correo, u.barrio
     FROM sesiones s
     JOIN usuarios u ON u.id = s.usuario_id
     WHERE s.token = ?`,
    [token]
  );
}

export async function cerrarSesionEnBD(db: SQLiteDatabase, token: string): Promise<void> {
  await db.runAsync('DELETE FROM sesiones WHERE token = ?', [token]);
}