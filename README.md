# Seguimiento de renovaciones de contratos en Salesforce

Proyecto independiente para gestionar el seguimiento comercial de contratos ficticios próximos a vencer.

## Estado

**V1 cerrada y aceptada el 24/11/2026 dentro del alcance demostrado, con límites de verificación documentados. Sin implantación productiva ni datos reales.** Referencia técnica revisada: 4af11abf473f0d1d7443e5539174c301f58e7d18. El [registro de cierre](docs/CIERRE-V1.md) recoge la aceptación y sus límites; el cierre documental se publicó en `184d17228c338586c78aef2432f3380ff848b22d`.

Se conserva el inventario de 432 registros de negocio y una compartición manual adicional. Las coberturas parciales de la matriz mantienen su nivel de evidencia. Ampliaciones y operaciones posteriores requieren un nuevo alcance explícito.

### Resultados históricos que sustentan la aceptación

Cambios de vencimiento y responsable comprobados el 24/11/2026: cambio de vencimiento, transferencia y restauración con tres jobs; creaciones 2, 2 y 0, con dos existentes al restaurar y sin reabrir el cerrado. Los 422 registros anteriores y 133 archivos históricos siguen intactos; se conservan diez registros nuevos y una compartición de lectura. El permiso temporal está retirado. [Resultados](docs/CAMBIOS-DE-VENCIMIENTO-Y-RESPONSABLE.md), [matriz de aceptación](docs/ACEPTACION-V1.md) y [guía de instalación](docs/INSTALACION.md).

Procesamiento por lotes implementado, validado y desplegado en la Developer Edition dedicada del ensayo histórico, API 65.0. Ese entorno no acredita autenticación vigente; hoy solo se dispone de una org Developer compartida. El lanzamiento manual captura una fecha y zona horaria, selecciona contratos Activos en la ventana inclusiva de 30 días y crea seguimientos mediante Batch Apex. La identidad canónica protege las inserciones y la repetición conserva los seguimientos existentes.

Revisión acotada del 24/11/2026: diagnóstico de reconciliación corregido y trazabilidad de fuentes contrastada. [Resultados y límites](docs/DIAGNOSTICO-Y-TRAZABILIDAD.md).

Pruebas Apex: 20/20 correctas, incluidas las 14 anteriores y seis regresiones. Demostración real: 120 contratos elegibles, cuatro controles excluidos y tres lotes de tamaño máximo 50. El primer lanzamiento creó 120 seguimientos; la repetición reconoció los 120 existentes sin modificarlos. Se conservan los 50 registros históricos y 247 registros nuevos inventariados.

Solapamiento y rechazo individual comprobados el 24/11/2026: dos jobs observados simultáneamente en Processing sobre 30 contratos; rechazo individual real de uno entre cinco y recuperación manual con una creación y cuatro existentes. Los 297 registros anteriores y 51 archivos de evidencia se conservan; quedan 77 registros nuevos inventariados. La regla temporal de ensayo está inactiva. [Resultados y límites](docs/SOLAPAMIENTO-Y-RECHAZO-INDIVIDUAL.md).

Reversión, aborto y recuperación comprobados: reversión completa de un lote con conservación del otro, aborto antes de comenzar y dos recuperaciones manuales que conservan historia. Los 374 registros anteriores y 82 evidencias siguen intactos; quedan 48 nuevos. Las reglas temporales están inactivas y la traza retirada. [Resultados](docs/REVERSION-ABORTO-Y-RECUPERACION.md).

Límites aceptados de la demostración: no se acreditan aborto a mitad del procesamiento, errores reales de start/finish, colisión de inserción, cruce de medianoche ni cambio estacional. Estos ensayos no acreditan rendimiento general.

## Funciones

- Comercial: lectura de contratos y actualización de estado y notas de seguimientos asignados.
- Coordinación: creación y edición de contratos, gestión y reasignación de seguimientos, lectura de ejecuciones e incidencias.
- Operador técnico: lanzamiento manual autorizado, resultados por ejecución y contraste con el trabajo real; permiso separado de las funciones comerciales.
- Informe Seguimientos de renovación pendientes: Pendiente o En curso y Aplicable=true, incluidos atrasados; agrupación por responsable y orden de vencimiento.
- Compartición manual de contratos tras transferencias, con revisión explícita de concesiones. No existe sincronización automática de propietarios.

El paquete de aplicación mantiene cuatro objetos, 35 campos y 21 validaciones. La organización conserva además tres reglas de ensayo inactivas, una de rechazo individual y dos de reversión de lote. Account conserva ReadWrite interno; el permiso comercial solo concede lectura. Los detalles están en [Acceso](docs/ACCESO.md).

## Estructura

| Ruta | Contenido |
|---|---|
| manifest/instalacion-v1.xml | Paquete conjunto de 36 miembros; conversión local comprobada, instalación limpia no ejecutada |
| scripts/cambios-vencimiento-responsable y docs/evidencias-fase-5 | Recorrido de vencimiento/responsable, conservación y permiso temporal retirado |
| force-app/main/default | Modelo, aplicación estándar, permisos, compartición, informe, cuatro clases Apex y un trigger |
| manifest/modelo-datos.xml | Modelo declarativo de contratos, seguimientos, ejecuciones e incidencias |
| manifest/verificacion-modelo.xml | Permiso técnico de verificación separado |
| manifest/gestion-comercial.xml | Gestión comercial |
| manifest/navegacion-informes.xml | Navegación de Informes |
| manifest/procesamiento-por-lotes.xml | 13 miembros explícitos; Salesforce procesó 21 componentes |
| manifest/diagnostico-reconciliacion.xml | Tres clases de la corrección del diagnóstico |
| scripts/comprobacion-modelo y scripts/gestion-comercial | Procedimientos y comprobaciones anteriores |
| scripts/procesamiento-por-lotes | Lanzamiento, contraste, demostración y conservación |
| scripts/diagnostico-y-trazabilidad | Trazabilidad reproducible y conservación de la revisión |
| docs/evidencias-fase-3 | Resultados sanitizados e inventario |
| scripts/reversion-y-recuperacion y docs/evidencias-fase-4b | Reversión, aborto, recuperación, conservación y reglas temporales |
| scripts/solapamiento-y-rechazo | Ensayos acotados, recuperación y conservación |
| docs/evidencias-fase-4a | Resultados por escenario y regla temporal fuera de la aplicación |

No se añaden LWC, Flow, integraciones, comunicaciones, programación ni reintentos. El estado de autenticación y los inventarios privados quedan excluidos de Git.

La [revisión editorial local](docs/MANTENIMIENTO-EDITORIAL.md) documenta etiquetas, compatibilidad de muestras, rutas y comprobaciones. Los nombres API y las evidencias históricas se conservan; los cambios locales no se han desplegado.

## Documentación

- [Cierre de V1 y límites aceptados](docs/CIERRE-V1.md)
- [Cambios de vencimiento y responsable](docs/CAMBIOS-DE-VENCIMIENTO-Y-RESPONSABLE.md) y [evidencias](docs/evidencias-fase-5.json)
- [Matriz AC-01 a AC-20 y aceptación con límites](docs/ACEPTACION-V1.md)
- [Instalación y configuración manual](docs/INSTALACION.md)
- [Reversión, aborto y recuperación](docs/REVERSION-ABORTO-Y-RECUPERACION.md)
- [Evidencias de reversión, aborto y recuperación](docs/evidencias-fase-4b.json)
- [Solapamiento, rechazo individual y recuperación](docs/SOLAPAMIENTO-Y-RECHAZO-INDIVIDUAL.md)
- [Evidencias de solapamiento y rechazo individual](docs/evidencias-fase-4a.json)
- [Procesamiento por lotes y repetición](docs/PROCESAMIENTO-POR-LOTES.md)
- [Decisiones transaccionales](docs/DECISIONES-PROCESAMIENTO.md)
- [Evidencias de procesamiento por lotes](docs/evidencias-fase-3.json)
- [Definición y criterios de aceptación](docs/PROJECT_BRIEF.md)
- [Modelo de datos](docs/MODELO_DATOS.md)
- [Estado e historial](docs/STATUS.md)
- [Entorno](docs/ENVIRONMENT.md)
- [Uso de la aplicación](docs/USO.md)
- [Acceso y reasignación](docs/ACCESO.md)
- [Gestión comercial y acceso](docs/GESTION-COMERCIAL.md) y [sus evidencias](docs/evidencias-fase-2.json)
- [Comprobación del modelo y sus límites](docs/COMPROBACION-MODELO.md)
