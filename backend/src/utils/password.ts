import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export async function hashearContraseña(contraseña: string): Promise<string> {
  return bcrypt.hash(contraseña, SALT_ROUNDS);
}

export async function compararContraseña(contraseña: string, hash: string): Promise<boolean> {
  return bcrypt.compare(contraseña, hash);
}

export function validarFormatoContraseña(contraseña: string): {
  valida: boolean;
  errores: string[];
} {
  const errores: string[] = [];

  if (contraseña.length < 8) {
    errores.push('Mínimo 8 caracteres');
  }

  if (!/[A-Z]/.test(contraseña)) {
    errores.push('Al menos una mayúscula');
  }

  if (!/[0-9]/.test(contraseña)) {
    errores.push('Al menos un número');
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(contraseña)) {
    errores.push('Al menos un carácter especial');
  }

  return {
    valida: errores.length === 0,
    errores,
  };
}
