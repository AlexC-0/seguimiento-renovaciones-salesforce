# Mantenimiento editorial local

Revisión del 08/12/2026 sobre main en `184d17228c338586c78aef2432f3380ff848b22d`, cierre documental ya publicado. La referencia técnica aceptada sigue siendo `4af11abf473f0d1d7443e5539174c301f58e7d18`, con aceptación del 24/11/2026 y sus límites originales.

## Cambios

Etiquetas y descripciones funcionales para roles, grupos, permisos y reglas de compartición; mensajes de autorización que explican el procesamiento requerido. La aplicación conserva Renovaciones de contratos y el informe Seguimientos de renovación pendientes. Las etiquetas locales figuran en [ACCESO](ACCESO.md). No se ha compilado ni desplegado esta revisión en Salesforce.

RenovacionesTest conserva sus 20 métodos y todas sus aserciones. Los actores transitorios, permisos creados por la suite y cuentas usan nombres del escenario. Los permisos, perfiles y funciones que la suite consulta conservan sus nombres API.

Las muestras futuras describen gestión comercial, procesamiento, solapamiento, recuperación o cambio de vencimiento. Los inventarios existentes mantienen su marca, mapas e IDs. Los alias comerciales nuevos comer_a y comer_b se reconocen junto a p06f2a y p06f2b; una colisión sin Id inventariado sigue deteniendo la preparación. El reconocimiento por nombre no autoriza escrituras. Los mensajes de rechazo nuevos son descriptivos; sus consumidores también reconocen los mensajes históricos, conservando las demás condiciones de diagnóstico.

La Developer Edition dedicada del ensayo es histórica. Hoy solo se dispone de una org Developer compartida; no se exige otra org ni se infiere autenticación actual del alias anterior. [Entorno](ENVIRONMENT.md) e [instalación](INSTALACION.md) separan esos estados.

## Correspondencia de rutas

Las carpetas trasladan todos sus archivos. Los enlaces, imports, comandos y plantillas apuntan a las rutas vigentes.

| Ruta anterior | Ruta vigente |
|---|---|
| docs/FASE-1B.md | docs/COMPROBACION-MODELO.md |
| docs/FASE-2.md | docs/GESTION-COMERCIAL.md |
| docs/FASE-3.md | docs/PROCESAMIENTO-POR-LOTES.md |
| docs/REVISION-FASE-3.md | docs/DIAGNOSTICO-Y-TRAZABILIDAD.md |
| docs/DECISIONES-FASE-3.md | docs/DECISIONES-PROCESAMIENTO.md |
| docs/FASE-4A.md | docs/SOLAPAMIENTO-Y-RECHAZO-INDIVIDUAL.md |
| docs/FASE-4B.md | docs/REVERSION-ABORTO-Y-RECUPERACION.md |
| docs/FASE-5.md | docs/CAMBIOS-DE-VENCIMIENTO-Y-RESPONSABLE.md |
| scripts/fase-1b | scripts/comprobacion-modelo |
| scripts/fase-2 | scripts/gestion-comercial |
| scripts/fase-3 | scripts/procesamiento-por-lotes |
| scripts/revision-fase-3 | scripts/diagnostico-y-trazabilidad |
| scripts/fase-4a | scripts/solapamiento-y-rechazo |
| scripts/fase-4b | scripts/reversion-y-recuperacion |
| scripts/fase-5 | scripts/cambios-vencimiento-responsable |
| manifest/modelo-p06.xml | manifest/modelo-datos.xml |
| manifest/verificacion-p06.xml | manifest/verificacion-modelo.xml |
| manifest/fase-2.xml | manifest/gestion-comercial.xml |
| manifest/fase-2-navegacion.xml | manifest/navegacion-informes.xml |
| manifest/fase-3.xml | manifest/procesamiento-por-lotes.xml |
| manifest/revision-fase-3.xml | manifest/diagnostico-reconciliacion.xml |

## Historia y compatibilidad conservadas

Los 175 archivos de docs/evidencias*, incluidos los 161 JSON, conservan rutas y bytes. [Inventario SHA-256](INVENTARIO-EVIDENCIAS.sha256): huellas de los bytes de la copia local antes de editar, sin normalización de finales de línea. No se regeneran recibos, hashes históricos ni estados anteriores de aceptación. Las rutas que aparecen dentro de esos recibos corresponden a su fecha de emisión. La tabla anterior y scripts/mantenimiento-editorial/rutas.cjs resuelven por separado las rutas vigentes.

Se conservan los nombres API P06_*, los DeveloperName de funciones y grupos, P06_BaseComercial, layouts P06 Gestión y referencias cruzadas de Salesforce. También se mantienen las carpetas privadas .sf/p06-*, el alias histórico, P06_SF_MODULES, marcadores de recibos P06_RESULT, P06_LANZAMIENTO, P06_CONTRASTE y los de ensayos, así como las claves funcionales de los mapas privados. No se cambian concesiones, jerarquía, filtros, selección por IDs ni condiciones de reglas. Las marcas P06-1B de recibos existentes no se reescriben; los nuevos bloques del modelo generan marcas Muestra-modelo.

verificar-trazabilidad.cjs conserva la pareja histórica SHA:ruta al leer git show. La ruta vigente se resuelve aparte y la salida nueva queda en .sf/mantenimiento-editorial/trazabilidad-reproducida.json. Las reconstrucciones no se comparan como si fueran las fuentes editoriales actuales ni sustituyen observaciones remotas.

Se conservan clave IdContrato18|AAAA-MM-DD, corte y zona capturados, ventana inclusiva hasta corte + 30 días, repetición sin alterar notas ni estados terminales, recuperación manual y revisión explícita de compartición tras transferencia. Los 432 registros de negocio y una compartición manual adicional son inventarios históricos, sin nueva consulta remota.

## Comprobaciones locales

- Observación de solapamiento: 3/3 casos; módulos de Salesforce CLI local disponibles sin autenticar.
- Observador de recuperación: 4/4 casos.
- Nombres y compatibilidad de muestras: 8/8 casos con entradas anteriores y nuevas; peticiones y archivos simulados en memoria, sin ejecución remota. Incluyen reanudación sin duplicados, selección por IDs y rechazo de una cuenta ajena.
- Trazabilidad histórica: cuatro fuentes reconstruidas, huellas originales y formatos reproducidos.
- Revisión estática: sintaxis de 64 scripts Node y tres PowerShell; 118 XML bien formados, 162 JSON legibles, imports relativos y enlaces locales comprobados. No hay enlaces con fragmento de ancla en las guías actuales. Se conservan las concesiones y referencias técnicas de 98 metadatos XML y los 20 métodos Apex, sin ejecutarlos.
- Manifiesto de instalación: 36 miembros y API 65.0 sin cambios; manifiestos trasladados con el mismo contenido.
- Conversión local: status 0 y 42 archivos MDAPI en un directorio temporal externo al repositorio. El primer intento quedó bloqueado al escribir el log global de la CLI; el segundo deshabilitó log y telemetría solo para ese proceso, sin cambiar configuración. Persisten los avisos auxiliares de Get-CimInstance del lanzador. No se normalizaron ni reemplazaron evidencias históricas para obtener el resultado.
- git diff --check correcto e índice vacío. La carpeta .vscode preexistente se conserva fuera de estos cambios.

Comandos de regresión desde la raíz:

~~~powershell
node --test scripts/solapamiento-y-rechazo/observacion.test.cjs
node --test scripts/reversion-y-recuperacion/observador.test.cjs
node --test scripts/muestras/nombres.test.cjs
node scripts/mantenimiento-editorial/verificar-local.cjs
node scripts/diagnostico-y-trazabilidad/verificar-trazabilidad.cjs
~~~

## Límites

Las 20 pruebas Apex siguen siendo evidencia histórica. No se ejecutan pruebas Apex, consultas, demostraciones, jobs, despliegues ni cambios en una organización para esta revisión. La conversión de formato local no acredita compilación por Salesforce ni instalación limpia. Los límites de aceptación, incluida la instalación limpia sin ejecutar, se conservan; no se convierten en tareas automáticas.
