import type { Categoria, Reporte } from '@/db/database';
import { obtenerSupabase, supabaseConfigurado } from '@/servicios/supabase';

const TABLA = 'reportes_publicos';
const TIEMPO_LIMITE_MS = 8000;

export type ReportePublico = {
  id: number;
  titulo: string;
  categoria: Categoria;
  barrio: string;
  latitud: number;
  longitud: number;
  resuelto: boolean;
  creado_en: string;
};

type ErrorSupabase = { message?: string; code?: string };

function normalizarCategoriaNube(cat: string): Categoria {
  const limpia = cat.trim().toLowerCase();
  if (limpia === 'basura') return 'basura';
  if (limpia === 'agua') return 'agua';
  if (limpia === 'áreas verdes' || limpia === 'areas verdes' || limpia === 'areas_verdes') {
    return 'areas_verdes';
  }
  return 'otro';
}

export function mensajeDeError(err: unknown): string {
  if (!supabaseConfigurado()) {
    return 'Falta configurar Supabase (.env).';
  }
  const msg =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as ErrorSupabase).message ?? '')
      : String(err ?? '');

  if (msg.includes('Tiempo de espera') || msg.includes('AbortError')) {
    return 'La nube tardó demasiado en responder (8 s).';
  }
  if (
    msg.includes('Network request failed') ||
    msg.includes('Failed to fetch')
  ) {
    return 'Sin conexión a internet. Tu reporte sigue guardado localmente.';
  }
  if (msg.includes('row-level security') || msg.includes('check')) {
    return 'Supabase rechazó los datos (revisa título entre 5 y 80 caracteres o coordenadas).';
  }
  return msg || 'No se pudo conectar con Supabase.';
}

function conTiempoLimite<T>(promesa: PromiseLike<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Tiempo de espera agotado')),
      TIEMPO_LIMITE_MS
    );
    Promise.resolve(promesa).then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export async function publicarReporte(reporte: Reporte): Promise<number> {
  if (reporte.latitud == null || reporte.longitud == null) {
    throw new Error('El reporte necesita ubicación GPS para publicarse.');
  }
  if (reporte.titulo.trim().length < 5) {
    throw new Error('El título debe tener al menos 5 caracteres para publicarse.');
  }

  const supabase = obtenerSupabase();
  const { data, error } = await conTiempoLimite(
    supabase
      .from(TABLA)
      .insert({
        titulo: reporte.titulo.trim(),
        categoria: normalizarCategoriaNube(reporte.categoria),
        barrio: reporte.barrio.trim(),
        latitud: reporte.latitud,
        longitud: reporte.longitud,
        resuelto: false,
      })
      .select('id')
      .single()
  );

  if (error) throw error;
  return data.id as number;
}

export async function listarReportesPublicos(): Promise<ReportePublico[]> {
  const supabase = obtenerSupabase();
  const { data, error } = await conTiempoLimite(
    supabase
      .from(TABLA)
      .select('id, titulo, categoria, barrio, latitud, longitud, resuelto, creado_en')
      .order('creado_en', { ascending: false })
      .limit(100)
  );

  if (error) throw error;
  return (data ?? []) as ReportePublico[];
}