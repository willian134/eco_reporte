import type { SQLiteDatabase } from 'expo-sqlite';

const VERSION_BD = 1;

export type Reporte = {
  id: number;
  titulo: string;
  categoria: string;
  barrio: string;
  resuelto: number;
  creado_en: string;
};

export async function migrarBaseDeDatos(db: SQLiteDatabase): Promise<void> {
  const fila = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const versionActual = fila?.user_version ?? 0;

  if (versionActual >= VERSION_BD) return;

  if (versionActual === 0) {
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
  datos: { titulo: string; categoria: string; barrio: string }
): Promise<void> {
  const fecha = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO reportes (titulo, categoria, barrio, resuelto, creado_en) VALUES (?, ?, ?, 0, ?)',
    [datos.titulo.trim(), datos.categoria.trim(), datos.barrio.trim(), fecha]
  );
}

export async function alternarResuelto(
  db: SQLiteDatabase,
  id: number,
  estadoActual: number
): Promise<void> {
  const nuevoEstado = estadoActual === 1 ? 0 : 1;
  await db.runAsync('UPDATE reportes SET resuelto = ? WHERE id = ?', [nuevoEstado, id]);
}

export async function eliminarReporte(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reportes WHERE id = ?', [id]);
}export async function obtenerReportePorId(
  db: SQLiteDatabase,
  id: number
): Promise<Reporte | null> {
  return await db.getFirstAsync<Reporte>(
    'SELECT * FROM reportes WHERE id = ?',
    [id]
  );
}