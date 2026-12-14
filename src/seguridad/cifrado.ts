import * as Crypto from 'expo-crypto';

// Cuántas veces se repite el hash. Más vueltas = más lento para un atacante.
export const ITERACIONES = 1000;

const aHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/** Sal: 16 bytes aleatorios, distinta para cada usuario. */
export function generarSal(): string {
  return aHex(Crypto.getRandomBytes(16));
}

/** Token de sesión: 32 bytes aleatorios (imposible de adivinar). */
export function generarToken(): string {
  return aHex(Crypto.getRandomBytes(32));
}

/** Genera el hash iterado de la contraseña combinada con la sal. */
export async function calcularHashClave(clave: string, sal: string): Promise<string> {
  let resultado = `${sal}:${clave}`;
  for (let i = 0; i < ITERACIONES; i++) {
    resultado = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      resultado
    );
  }
  return resultado;
}

/** Verifica que el correo tenga un formato válido (usuario@dominio.ext). */
export function esCorreoValido(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim());
}

/** Valida los requisitos mínimos de contraseña segura. */
export function validarRequisitosClave(clave: string) {
  return {
    longitud: clave.length >= 8,
    mayuscula: /[A-Z]/.test(clave),
    minuscula: /[a-z]/.test(clave),
    numero: /[0-9]/.test(clave),
  };
}