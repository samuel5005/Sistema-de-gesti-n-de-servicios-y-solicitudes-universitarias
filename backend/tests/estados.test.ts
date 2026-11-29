import { ContextoTransicion, estadosPermitidos, validarTransicion } from '../src/utils/estados';

// Contexto base: funcionario responsable de una solicitud EN_PROCESO
const base: ContextoTransicion = {
  estadoActual: 'EN_PROCESO',
  nuevoEstado: 'RESUELTA',
  rol: 'FUNCIONARIO',
  esResponsable: true,
  esSolicitante: false,
  tieneSolucion: true,
  motivo: '',
};

describe('Ciclo de vida de la solicitud', () => {
  test('CP-01 El funcionario responsable inicia la atención de una solicitud asignada', () => {
    expect(validarTransicion({ ...base, estadoActual: 'ASIGNADA', nuevoEstado: 'EN_PROCESO' })).toBeNull();
  });

  test('CP-02 No se puede saltar de REGISTRADA a CERRADA', () => {
    const error = validarTransicion({ ...base, rol: 'ADMIN', estadoActual: 'REGISTRADA', nuevoEstado: 'CERRADA' });
    expect(error).toMatch(/No se puede pasar de REGISTRADA a CERRADA/);
  });

  test('CP-03 RESUELTA exige solución registrada (regla de negocio)', () => {
    expect(validarTransicion({ ...base, tieneSolucion: false })).toMatch(/registrar la solución/);
    expect(validarTransicion(base)).toBeNull();
  });

  test('CP-04 Un funcionario que no es el responsable no puede cambiar el estado', () => {
    expect(validarTransicion({ ...base, esResponsable: false })).toMatch(/no tiene permiso/);
  });

  test('CP-05 Un estudiante no puede marcar como resuelta', () => {
    expect(
      validarTransicion({ ...base, rol: 'ESTUDIANTE', esResponsable: false, esSolicitante: true })
    ).toMatch(/no tiene permiso/);
  });

  test('CP-06 Una solicitud CERRADA solo se reabre por un gestor y con motivo', () => {
    const cerrada = { ...base, estadoActual: 'CERRADA' as const, nuevoEstado: 'REABIERTA' as const };
    expect(validarTransicion({ ...cerrada, rol: 'SUPERVISOR', esResponsable: false })).toMatch(/motivo/);
    expect(
      validarTransicion({ ...cerrada, rol: 'SUPERVISOR', esResponsable: false, motivo: 'Reclamo del estudiante' })
    ).toBeNull();
    expect(validarTransicion({ ...cerrada, motivo: 'x' })).toMatch(/no tiene permiso/);
  });

  test('CP-07 Una solicitud CERRADA no admite otros cambios', () => {
    expect(
      validarTransicion({ ...base, rol: 'ADMIN', estadoActual: 'CERRADA', nuevoEstado: 'EN_PROCESO', motivo: 'x' })
    ).toMatch(/No se puede pasar/);
  });

  test('CP-08 Rechazar exige motivo', () => {
    const rechazo = { ...base, rol: 'SUPERVISOR' as const, estadoActual: 'REGISTRADA' as const, nuevoEstado: 'RECHAZADA' as const };
    expect(validarTransicion(rechazo)).toMatch(/motivo/);
    expect(validarTransicion({ ...rechazo, motivo: 'Fuera del alcance del servicio' })).toBeNull();
  });

  test('CP-09 ASIGNADA solo se alcanza con la operación de asignar', () => {
    expect(
      validarTransicion({ ...base, rol: 'ADMIN', estadoActual: 'REGISTRADA', nuevoEstado: 'ASIGNADA' })
    ).toMatch(/Asignar responsable/);
  });

  test('CP-10 El estudiante solicitante cierra una solicitud resuelta', () => {
    expect(
      validarTransicion({
        ...base,
        rol: 'ESTUDIANTE',
        esResponsable: false,
        esSolicitante: true,
        estadoActual: 'RESUELTA',
        nuevoEstado: 'CERRADA',
      })
    ).toBeNull();
  });

  test('CP-11 Un estudiante no puede cerrar la solicitud de otro', () => {
    expect(
      validarTransicion({
        ...base,
        rol: 'ESTUDIANTE',
        esResponsable: false,
        esSolicitante: false,
        estadoActual: 'RESUELTA',
        nuevoEstado: 'CERRADA',
      })
    ).toMatch(/no tiene permiso/);
  });

  test('CP-12 Las acciones ofrecidas en pantalla coinciden con las reglas', () => {
    expect(
      estadosPermitidos({ estadoActual: 'RESUELTA', rol: 'ESTUDIANTE', esResponsable: false, esSolicitante: true, tieneSolucion: true }).sort()
    ).toEqual(['CERRADA', 'EN_PROCESO']);
    expect(
      estadosPermitidos({ estadoActual: 'REGISTRADA', rol: 'FUNCIONARIO', esResponsable: false, esSolicitante: false, tieneSolucion: false })
    ).toEqual([]);
  });
});
