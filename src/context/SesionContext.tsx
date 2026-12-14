import { useSQLiteContext } from 'expo-sqlite';
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  cerrarSesionEnBD,
  iniciarSesionUsuario,
  obtenerUsuarioPorToken,
  registrarUsuario,
  type Usuario,
} from '@/db/usuarios';
import { eliminarToken, guardarToken, obtenerToken } from '@/storage/sesion';

type SesionContextType = {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (correo: string, clave: string) => Promise<void>;
  registrar: (datos: { nombre: string; correo: string; barrio: string; clave: string }) => Promise<void>;
  cerrarSesion: () => Promise<void>;
};

const SesionContext = createContext<SesionContextType | undefined>(undefined);

export function SesionProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await obtenerToken();
        if (token) {
          const usr = await obtenerUsuarioPorToken(db, token);
          if (usr) {
            setUsuario(usr);
          } else {
            await eliminarToken();
          }
        }
      } finally {
        setCargando(false);
      }
    })();
  }, [db]);

  const iniciarSesion = async (correo: string, clave: string) => {
    const res = await iniciarSesionUsuario(db, correo, clave);
    await guardarToken(res.token);
    setUsuario(res.usuario);
  };

  const registrar = async (datos: { nombre: string; correo: string; barrio: string; clave: string }) => {
    const res = await registrarUsuario(db, datos);
    await guardarToken(res.token);
    setUsuario(res.usuario);
  };

  const cerrarSesion = async () => {
    const token = await obtenerToken();
    if (token) {
      await cerrarSesionEnBD(db, token);
      await eliminarToken();
    }
    setUsuario(null);
  };

  return (
    <SesionContext.Provider value={{ usuario, cargando, iniciarSesion, registrar, cerrarSesion }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const ctx = useContext(SesionContext);
  if (!ctx) throw new Error('useSesion debe usarse dentro de SesionProvider');
  return ctx;
}