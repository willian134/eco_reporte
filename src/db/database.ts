import type { SQLiteDatabase } from 'expo-sqlite';

const VERSION_BD = 4;

export type Categoria = 'basura' | 'areas_verdes' | 'agua' | 'otro';

export type Reporte = {
  id: number;
  titulo: string;
  categoria: string;
  barrio: string;
  resuelto: number;
  creado_en: string;
  usuario_id: number | null;
  foto_uri: string | null;
  latitud: number | null;
  longitud: number | null;
  barrio_gps: string | null;
  remoto_id: number | null;
};

export async function migrarBaseDeDatos(db: SQLiteDatabase): Promise<void> {
  const fila = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const versionActual = fila?.user_version ?? 0;

  if (versionActual >= VERSION_BD) return;

  if (versionActual < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS reportes (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo     TEXT    NOT NULL,
        categoria  TEXT    NOT NULL,
        barrio     TEXT    NOT NULL,
        resuelto   INTEGER NOT NULL DEFAULT 0,
        creado_en  TEXT    NOT NULL
      );
    `);
  }

  if (versionActual < 2) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id                INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre            TEXT    NOT NULL,
        correo            TEXT    NOT NULL UNIQUE,
        barrio            TEXT    NOT NULL,
        hash_clave        TEXT    NOT NULL,
        sal               TEXT    NOT NULL,
        intentos_fallidos INTEGER NOT NULL DEFAULT 0,
        bloqueado_hasta   INTEGER NOT NULL DEFAULT 0,
        creado_en         TEXT    NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sesiones (
        token      TEXT    PRIMARY KEY,
        usuario_id INTEGER NOT NULL,
        creado_en  TEXT    NOT NULL,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
      );

      ALTER TABLE reportes ADD COLUMN usuario_id INTEGER;
    `);
  }

  if (versionActual < 3) {
    await db.execAsync(`
      ALTER TABLE reportes ADD COLUMN foto_uri TEXT;
      ALTER TABLE reportes ADD COLUMN latitud REAL;
      ALTER TABLE reportes ADD COLUMN longitud REAL;
      ALTER TABLE reportes ADD COLUMN barrio_gps TEXT;
    `);
  }

  if (versionActual < 4) {
    await db.execAsync(`
      ALTER TABLE reportes ADD COLUMN remoto_id INTEGER;
    `);
  }

  await db.execAsync(`PRAGMA user_version = ${VERSION_BD}`);
}

export async function listarReportes(db: SQLiteDatabase): Promise<Reporte[]> {
  return await db.getAllAsync<Reporte>('SELECT * FROM reportes ORDER BY id DESC');
}

export async function listarReportesPorCategoria(
  db: SQLiteDatabase,
  categoria: string
): Promise<Reporte[]> {
  if (categoria === 'Todas') {
    return await listarReportes(db);
  }
  return await db.getAllAsync<Reporte>(
    'SELECT * FROM reportes WHERE categoria = ? ORDER BY id DESC',
    [categoria]
  );
}

export async function crearReporte(
  db: SQLiteDatabase,
  datos: {
    titulo: string;
    categoria: string;
    barrio: string;
    usuarioId: number;
    fotoUri?: string | null;
    latitud?: number | null;
    longitud?: number | null;
    barrioGps?: string | null;
  }
): Promise<void> {
  const fecha = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO reportes (titulo, categoria, barrio, resuelto, creado_en, usuario_id, foto_uri, latitud, longitud, barrio_gps, remoto_id)
     VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, ?, NULL)`,
    [
      datos.titulo.trim(),
      datos.categoria.trim(),
      datos.barrio.trim(),
      fecha,
      datos.usuarioId,
      datos.fotoUri ?? null,
      datos.latitud ?? null,
      datos.longitud ?? null,
      datos.barrioGps ?? null,
    ]
  );
}

export async function marcarPublicado(
  db: SQLiteDatabase,
  idLocal: number,
  remotoId: number
): Promise<void> {
  await db.runAsync(
    'UPDATE reportes SET remoto_id = ? WHERE id = ?',
    [remotoId, idLocal]
  );
}

export async function alternarResuelto(
  db: SQLiteDatabase,
  id: number,
  estadoActual: number,
  usuarioId: number
): Promise<void> {
  const nuevoEstado = estadoActual === 1 ? 0 : 1;
  await db.runAsync(
    'UPDATE reportes SET resuelto = ? WHERE id = ? AND usuario_id = ?',
    [nuevoEstado, id, usuarioId]
  );
}

export async function eliminarReporte(
  db: SQLiteDatabase,
  id: number,
  usuarioId: number
): Promise<void> {
  await db.runAsync(
    'DELETE FROM reportes WHERE id = ? AND usuario_id = ?',
    [id, usuarioId]
  );
}

export async function obtenerReportePorId(
  db: SQLiteDatabase,
  id: number
): Promise<Reporte | null> {
  return await db.getFirstAsync<Reporte>(
    'SELECT * FROM reportes WHERE id = ?',
    [id]
  );
}

export async function contarPendientes(
  db: SQLiteDatabase,
  usuarioId: number
): Promise<number> {
  const fila = await db.getFirstAsync<{ total: number }>(
    'SELECT COUNT(*) AS total FROM reportes WHERE usuario_id = ? AND resuelto = 0',
    [usuarioId]
  );
  return fila?.total ?? 0;
}