# Diagrama de Estados y Procesos

## Estado de Solicitud

### Diagrama de Transición de Estados

```
┌─────────────────────────────────────────────────────────────────┐
│                    CICLO DE VIDA DE SOLICITUD                   │
└─────────────────────────────────────────────────────────────────┘

                              ┌──────────────┐
                              │  REGISTRADA  │  ← Creada por Estudiante
                              │              │
                              │  Esperando   │
                              │ asignación   │
                              └──────┬───────┘
                                     │
                        ┌────────────┴────────────┐
                        │                         │
                   ┌────▼─────┐           ┌───────▼──┐
                   │ ASIGNADA  │           │RECHAZADA │  (opcional)
                   │           │           │          │
                   │Asignado a │           │Rechazo   │
                   │funcionario│           │del request
                   └────┬──────┘           └──────────┘
                        │
                   ┌────▼────────┐
                   │  EN_PROCESO │
                   │             │
                   │  Trabajando │
                   │  en solución│
                   └────┬────────┘
                        │
                 ┌──────┴───────┐
                 │              │
            ┌────▼──┐      ┌────▼──────┐
            │RESUELTA│      │RECHAZADA  │  (Rechazo en proceso)
            │        │      │           │
            │Solución│      │Rechazo del│
            │registrada    │trabajo    │
            └────┬──┘      └───────────┘
                 │
            ┌────▼──────┐
            │  CERRADA   │  (Final)
            │            │
            │ Finalizada │
            └────────────┘
```

---

## Estados Detallados

### 1. **REGISTRADA**
- **Descripción:** Solicitud recién creada, esperando revisión y asignación
- **Acciones posibles:** 
  - Cambiar a ASIGNADA (por Admin/Supervisor)
  - Cambiar a RECHAZADA
- **Duración típica:** 1-2 días
- **Responsable:** Admin
- **Notificaciones:** Admin notificado de nueva solicitud

### 2. **ASIGNADA**
- **Descripción:** Solicitud asignada a un funcionario específico
- **Acciones posibles:**
  - Cambiar a EN_PROCESO (por Funcionario)
  - Cambiar a RECHAZADA
  - Cambiar a REGISTRADA (reasignación)
- **Duración típica:** 1-3 días
- **Responsable:** Funcionario asignado
- **Notificaciones:** Funcionario notificado de asignación

### 3. **EN_PROCESO**
- **Descripción:** Funcionario trabajando activamente en la solicitud
- **Acciones posibles:**
  - Registrar solución
  - Cambiar a RESUELTA (con solución)
  - Cambiar a RECHAZADA
  - Registrar observaciones
- **Duración típica:** 3-10 días
- **Responsable:** Funcionario asignado
- **Notificaciones:** Estudiante puede ver observaciones del progreso

### 4. **RESUELTA**
- **Descripción:** Se ha encontrado solución y está documentada
- **Acciones posibles:**
  - Cambiar a CERRADA (por Estudiante o Admin)
  - Volver a EN_PROCESO (si no es satisfactoria)
- **Duración típica:** 1-5 días
- **Responsable:** Funcionario / Estudiante (revisión)
- **Notificaciones:** Estudiante notificado de solución

### 5. **RECHAZADA**
- **Descripción:** Solicitud rechazada (fuera de alcance, etc.)
- **Acciones posibles:**
  - Cambiar a CERRADA (confirmación de rechazo)
  - Cambiar a REGISTRADA (apelación)
- **Duración típica:** Final después de 1-2 días
- **Responsable:** Funcionario/Admin
- **Notificaciones:** Estudiante notificado con motivo de rechazo

### 6. **CERRADA**
- **Descripción:** Solicitud finalizada, no hay más acciones
- **Acciones posibles:** Ninguna (estado final)
- **Duración:** Final
- **Responsable:** N/A
- **Notificaciones:** Confirmación de cierre al estudiante

---

## Flujo de Proceso Principal

```
INICIO
  │
  ├─→ Estudiante crea solicitud
  │       │
  │       └─→ Estado: REGISTRADA
  │             ├─ Se registra en HistorialCambios
  │             ├─ Se crea Notificación para Admin
  │             └─ Se asigna código único
  │
  ├─→ Admin revisa y asigna
  │       │
  │       └─→ Estado: ASIGNADA
  │             ├─ Se registra cambio
  │             ├─ Se notifica Funcionario
  │             └─ Se asigna responsable
  │
  ├─→ Funcionario atiende
  │       │
  │       └─→ Estado: EN_PROCESO
  │             ├─ Se registra cambio
  │             ├─ Puede agregar Observaciones
  │             └─ Puede registrar archivos
  │
  ├─→ Funcionario aplica solución
  │       │
  │       └─→ Registra Solución
  │             ├─ Estado: RESUELTA
  │             ├─ Se registra cambio
  │             ├─ Se notifica Estudiante
  │             └─ Solución visible en detalles
  │
  ├─→ Estudiante confirma o solicita cambios
  │       │
  │       ├─ Si confirma → Estado: CERRADA (FINAL)
  │       └─ Si requiere cambios → Vuelve a EN_PROCESO
  │
  └─→ FIN
```

---

## Reglas de Transición

| De Estado | A Estado | Permitido por | Condiciones |
|-----------|----------|--------------|------------|
| REGISTRADA | ASIGNADA | Admin | Debe haber funcionario disponible |
| REGISTRADA | RECHAZADA | Admin | Puede especificar motivo |
| ASIGNADA | EN_PROCESO | Funcionario | Asignado debe ser responsable |
| ASIGNADA | REGISTRADA | Admin | Reasignación |
| ASIGNADA | RECHAZADA | Funcionario | Puede especificar motivo |
| EN_PROCESO | RESUELTA | Funcionario | Debe haber solución registrada |
| EN_PROCESO | RECHAZADA | Funcionario | Puede especificar motivo |
| RESUELTA | CERRADA | Estudiante/Admin | Confirmación del cierre |
| RESUELTA | EN_PROCESO | Funcionario | Si solución insuficiente |
| RECHAZADA | REGISTRADA | Admin | Si hay apelación del estudiante |
| RECHAZADA | CERRADA | Admin | Cierre de rechazo |

---

## Eventos del Sistema

### Eventos que Disparan Cambios de Estado

| Evento | Disparador | Resultado |
|--------|-----------|-----------|
| NuevaSolicitud | Estudiante crea | REGISTRADA |
| Asignación | Admin asigna | ASIGNADA |
| InicioAtención | Funcionario comienza | EN_PROCESO |
| RegistroSolución | Funcionario registra | RESUELTA |
| ConfirmaciónEstudiante | Estudiante confirma | CERRADA |
| Rechazo | Funcionario/Admin rechaza | RECHAZADA |
| CierreRechazo | Admin cierra rechazo | CERRADA |

---

## Notificaciones por Cambio de Estado

```
Cuando cambia el estado, se generan notificaciones:

REGISTRADA → ASIGNADA
├─ Destinatario: Funcionario asignado
├─ Mensaje: "Se te ha asignado la solicitud [código]"
└─ Acción: Ir a detalle de solicitud

ASIGNADA → EN_PROCESO
├─ Destinatario: Estudiante
├─ Mensaje: "Tu solicitud [código] está siendo atendida"
└─ Acción: Ver detalle

EN_PROCESO → RESUELTA
├─ Destinatario: Estudiante
├─ Mensaje: "Tu solicitud [código] ha sido resuelta"
├─ Adjunto: Descripción de solución
└─ Acción: Ver solución

Cualquier → RECHAZADA
├─ Destinatario: Estudiante
├─ Mensaje: "Tu solicitud [código] ha sido rechazada: [motivo]"
└─ Acción: Ver detalles del rechazo

RESUELTA → CERRADA
├─ Destinatario: Estudiante
├─ Mensaje: "Tu solicitud [código] ha sido cerrada"
└─ Acción: Ir a solicitud cerrada
```

---

## Tiempos Típicos de Proceso

```
Escenario Normal:
├─ REGISTRADA → ASIGNADA: 1-2 días
├─ ASIGNADA → EN_PROCESO: 1 día
├─ EN_PROCESO → RESUELTA: 3-7 días
├─ RESUELTA → CERRADA: 1-3 días
└─ TOTAL: 6-13 días

Escenario Rápido:
└─ TOTAL: 2-3 días

Escenario Lento/Complejo:
└─ TOTAL: 20+ días

Escenario Rechazado:
├─ REGISTRADA → ASIGNADA: 1 día
├─ ASIGNADA → RECHAZADA: 1-2 días
└─ TOTAL: 2-3 días
```

---

## Métricas Basadas en Estados

```
Solicitudes por Estado (Ejemplo):
├─ REGISTRADA: 15 (12%)
├─ ASIGNADA: 25 (20%)
├─ EN_PROCESO: 50 (40%)
├─ RESUELTA: 20 (16%)
├─ RECHAZADA: 10 (8%)
└─ CERRADA: 5 (4%)

Tiempo Promedio por Estado:
├─ REGISTRADA: 1.5 días
├─ ASIGNADA: 1.2 días
├─ EN_PROCESO: 5 días
├─ RESUELTA: 2 días
└─ TOTAL: 9.7 días

Tasa de Rechazo: 8%
Tasa de Cierre: 4% (esperando que suba)
```

---

## Transiciones implementadas (versión final)

Esta tabla es la fuente de verdad: corresponde exactamente a `backend/src/utils/estados.ts` y está cubierta por las pruebas automáticas de `backend/tests/estados.test.ts`. **Gestor** = Administrador o Supervisor; **Responsable** = funcionario asignado; **Solicitante** = estudiante que registró la solicitud.

| Desde | Hacia | Quién | Condición |
|---|---|---|---|
| REGISTRADA | ASIGNADA | Gestor | Solo con "Asignar responsable"; el responsable debe ser funcionario activo |
| REGISTRADA | RECHAZADA | Gestor | Motivo obligatorio |
| ASIGNADA | EN_PROCESO | Responsable | — |
| ASIGNADA | RECHAZADA | Gestor o Responsable | Motivo obligatorio |
| ASIGNADA | REGISTRADA | Gestor | Motivo obligatorio; libera el responsable para reasignar |
| ASIGNADA | ASIGNADA | Gestor | Reasignación; motivo obligatorio |
| EN_PROCESO | RESUELTA | Responsable | Debe existir una solución registrada |
| EN_PROCESO | RECHAZADA | Gestor o Responsable | Motivo obligatorio |
| RESUELTA | CERRADA | Solicitante o Gestor | — |
| RESUELTA | EN_PROCESO | Solicitante o Gestor | Motivo obligatorio; la solución anterior se descarta |
| RECHAZADA | CERRADA | Solicitante o Gestor | — |
| RECHAZADA | REGISTRADA | Solicitante o Gestor | Apelación; motivo obligatorio |
| CERRADA | REABIERTA | Gestor | Reapertura autorizada; motivo obligatorio |
| REABIERTA | EN_PROCESO | Responsable | — |
| REABIERTA | REGISTRADA | Gestor | Motivo obligatorio |

Todo cambio guarda en `HistorialCambios` la fecha, el usuario, el valor anterior, el nuevo y el motivo, y genera notificaciones internas a los involucrados. Una solicitud CERRADA no admite cambios ni observaciones hasta que un gestor la reabre.
