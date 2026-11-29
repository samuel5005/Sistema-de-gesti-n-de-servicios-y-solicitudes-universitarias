/**
 * Reglas del ciclo de vida de una solicitud (patrón State en forma de tabla).
 *
 * Esta lógica no depende de la base de datos, por eso se puede probar de forma
 * aislada (ver tests/estados.test.ts). El servicio de solicitudes la consulta
 * antes de cualquier cambio de estado.
 */

export type Rol = 'ADMIN' | 'ESTUDIANTE' | 'FUNCIONARIO' | 'SUPERVISOR';

export type Estado =
  | 'REGISTRADA'
  | 'ASIGNADA'
  | 'EN_PROCESO'
  | 'RESUELTA'
  | 'CERRADA'
  | 'RECHAZADA'
  | 'REABIERTA';

export const ESTADOS: Estado[] = [
  'REGISTRADA',
  'ASIGNADA',
  'EN_PROCESO',
  'RESUELTA',
  'CERRADA',
  'RECHAZADA',
  'REABIERTA',
];

/** Quién puede ejecutar una transición. */
type Actor = 'GESTOR' | 'RESPONSABLE' | 'SOLICITANTE';
// GESTOR = Administrador o Supervisor
// RESPONSABLE = funcionario asignado a la solicitud
// SOLICITANTE = estudiante que registró la solicitud

interface Transicion {
  actores: Actor[];
  motivoObligatorio: boolean;
}

/**
 * Transiciones permitidas por cambio de estado.
 * ASIGNADA no aparece aquí como destino: se alcanza solo con la operación
 * "asignar responsable", que además guarda quién es el responsable.
 */
export const TRANSICIONES: Record<Estado, Partial<Record<Estado, Transicion>>> = {
  REGISTRADA: {
    RECHAZADA: { actores: ['GESTOR'], motivoObligatorio: true },
  },
  ASIGNADA: {
    EN_PROCESO: { actores: ['RESPONSABLE'], motivoObligatorio: false },
    RECHAZADA: { actores: ['GESTOR', 'RESPONSABLE'], motivoObligatorio: true },
    REGISTRADA: { actores: ['GESTOR'], motivoObligatorio: true }, // liberar para reasignar
  },
  EN_PROCESO: {
    RESUELTA: { actores: ['RESPONSABLE'], motivoObligatorio: false }, // exige solución
    RECHAZADA: { actores: ['GESTOR', 'RESPONSABLE'], motivoObligatorio: true },
  },
  RESUELTA: {
    CERRADA: { actores: ['SOLICITANTE', 'GESTOR'], motivoObligatorio: false },
    EN_PROCESO: { actores: ['SOLICITANTE', 'GESTOR'], motivoObligatorio: true }, // solución no satisfactoria
  },
  RECHAZADA: {
    CERRADA: { actores: ['SOLICITANTE', 'GESTOR'], motivoObligatorio: false },
    REGISTRADA: { actores: ['SOLICITANTE', 'GESTOR'], motivoObligatorio: true }, // apelación
  },
  CERRADA: {
    REABIERTA: { actores: ['GESTOR'], motivoObligatorio: true }, // reapertura autorizada
  },
  REABIERTA: {
    EN_PROCESO: { actores: ['RESPONSABLE'], motivoObligatorio: false },
    REGISTRADA: { actores: ['GESTOR'], motivoObligatorio: true },
  },
};

/** Estados desde los que se puede asignar o reasignar un responsable. */
export const ESTADOS_ASIGNABLES: Estado[] = ['REGISTRADA', 'ASIGNADA', 'REABIERTA'];

export interface ContextoTransicion {
  estadoActual: Estado;
  nuevoEstado: Estado;
  rol: Rol;
  esResponsable: boolean;
  esSolicitante: boolean;
  tieneSolucion: boolean;
  motivo?: string | null;
}

function actoresDelUsuario(ctx: ContextoTransicion): Actor[] {
  const actores: Actor[] = [];
  if (ctx.rol === 'ADMIN' || ctx.rol === 'SUPERVISOR') actores.push('GESTOR');
  if (ctx.rol === 'FUNCIONARIO' && ctx.esResponsable) actores.push('RESPONSABLE');
  if (ctx.rol === 'ESTUDIANTE' && ctx.esSolicitante) actores.push('SOLICITANTE');
  return actores;
}

/**
 * Devuelve null si la transición es válida, o el motivo por el que no lo es.
 */
export function validarTransicion(ctx: ContextoTransicion): string | null {
  if (!ESTADOS.includes(ctx.nuevoEstado)) {
    return `Estado desconocido: ${ctx.nuevoEstado}`;
  }

  if (ctx.nuevoEstado === 'ASIGNADA') {
    return 'Para asignar una solicitud use la opción "Asignar responsable"';
  }

  const transicion = TRANSICIONES[ctx.estadoActual]?.[ctx.nuevoEstado];
  if (!transicion) {
    return `No se puede pasar de ${ctx.estadoActual} a ${ctx.nuevoEstado}`;
  }

  const actores = actoresDelUsuario(ctx);
  if (!transicion.actores.some((a) => actores.includes(a))) {
    return `Su rol no tiene permiso para pasar la solicitud de ${ctx.estadoActual} a ${ctx.nuevoEstado}`;
  }

  if (transicion.motivoObligatorio && !ctx.motivo?.trim()) {
    return `Debe indicar el motivo para pasar a ${ctx.nuevoEstado}`;
  }

  if (ctx.nuevoEstado === 'RESUELTA' && !ctx.tieneSolucion) {
    return 'Debe registrar la solución antes de marcar la solicitud como RESUELTA';
  }

  return null;
}

/** Estados a los que el usuario puede llevar la solicitud (para mostrar en pantalla). */
export function estadosPermitidos(ctx: Omit<ContextoTransicion, 'nuevoEstado' | 'motivo'>): Estado[] {
  const destinos = Object.keys(TRANSICIONES[ctx.estadoActual] || {}) as Estado[];
  return destinos.filter(
    (nuevoEstado) =>
      validarTransicion({ ...ctx, nuevoEstado, motivo: 'x', tieneSolucion: true }) === null
  );
}
