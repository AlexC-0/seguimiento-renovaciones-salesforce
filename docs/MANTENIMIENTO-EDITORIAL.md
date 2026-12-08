# Mantenimiento editorial local

Revisión editorial del 08/12/2026, publicada en `cae3b454e3f991e8fd9b81734fb79f558ef8fd69`, y corrección local de su reproducibilidad sobre esa referencia. El cierre documental ya se publicó en `184d17228c338586c78aef2432f3380ff848b22d`. La referencia técnica aceptada sigue siendo `4af11abf473f0d1d7443e5539174c301f58e7d18`, con aceptación del 24/11/2026 y sus límites originales.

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

Los 175 recibos de docs/evidencias*, incluidos los 161 JSON, no se editan ni regeneran. Conservan sus rutas y las huellas históricas que contienen. Las rutas internas corresponden a su fecha de emisión. La tabla anterior y scripts/mantenimiento-editorial/rutas.cjs resuelven por separado las rutas vigentes.

El [inventario SHA-256](INVENTARIO-EVIDENCIAS.sha256) contiene ahora las huellas de los **bytes exactos de los blobs Git de `184d17228c338586c78aef2432f3380ff848b22d`**. No son huellas del checkout. Se corrigen siete entradas que dependían de los finales de línea de la copia local. La lista se contrasta con las 175 rutas de esa base inmutable, no solo con un recuento; se exigen también sus 161 JSON y ausencia de rutas duplicadas, añadidas o ausentes.

El verificador diferencia tres comparaciones:

| Comparación | Bytes utilizados y referencia |
|---|---|
| Huella del inventario | SHA-256 del blob base sin transformar, leído con git cat-file; debe coincidir exactamente con la entrada del inventario |
| Recibo publicado | Blob del HEAD resuelto al iniciar la comprobación frente al blob base, ambos con N1 |
| Recibo local | Archivo del directorio de trabajo frente al blob base, ambos con N1 |

N1 decodifica UTF-8 estrictamente y sustituye **solo CRLF por LF**. Conserva BOM, espacios, Unicode, CR aislados y el salto final; no aplica N2 ni vuelve a serializar JSON. Así se toleran conversiones de fin de línea del checkout y se rechazan cambios de contenido. Las coincidencias de bytes sin transformar se informan aparte: una coincidencia N1 no se presenta como igualdad de bytes. El propio inventario se lee tanto con LF como con CRLF.

Los hashes incluidos dentro de los recibos mantienen su significado histórico: pueden corresponder a archivos locales, fuentes validadas o Body remoto según el recibo. No se sustituyen por las nuevas huellas del inventario. La conservación exacta de los bytes locales de los 175 recibos durante esta corrección se contrasta además con una captura inicial privada.

Se conservan los nombres API P06_*, los DeveloperName de funciones y grupos, P06_BaseComercial, layouts P06 Gestión y referencias cruzadas de Salesforce. También se mantienen las carpetas privadas .sf/p06-*, el alias histórico, P06_SF_MODULES, marcadores de recibos P06_RESULT, P06_LANZAMIENTO, P06_CONTRASTE y los de ensayos, así como las claves funcionales de los mapas privados. No se cambian concesiones, jerarquía, filtros, selección por IDs ni condiciones de reglas. Las marcas P06-1B de recibos existentes no se reescriben; los nuevos bloques del modelo generan marcas Muestra-modelo.

verificar-trazabilidad.cjs conserva la pareja histórica SHA:ruta de la base `31528e267a3f2d65ba41015dc1ef9a5838c56195` al leer git show. La ruta vigente se resuelve aparte y la salida nueva queda en .sf/mantenimiento-editorial/trazabilidad-reproducida.json. Las reconstrucciones no se comparan como si fueran las fuentes editoriales actuales ni sustituyen observaciones remotas. La ausencia de core.autocrlf se registra como null y es válida. Solo el comando git hash-object que reproduce la transformación histórica recibe core.autocrlf=true y core.safecrlf=false; no se escribe configuración, índice ni objetos y los demás comandos conservan su entorno.

P06_Reasignar se restituye literalmente en las dos menciones dañadas de AGENTS.md y ACCESO.md. Los permisos personalizados y conjuntos citados se contrastan con sus metadatos. Los rótulos operativos y variables de ejemplo usan nombres funcionales; permanecen los nombres API instalados, los marcadores consumidos y las referencias históricas necesarias.

El antiguo generador documentar.cjs de reversión y recuperación queda limitado a `--vista-previa DIRECTORIO_TEMPORAL_VACIO`. Reconstruye sus guías de entrada desde su base histórica y escribe únicamente en la copia temporal, sin dependencias de autenticación ni escritura de recibos. Sus textos nuevos usan rótulos funcionales. No sirve para regenerar el estado vigente: sin esa opción se detiene antes de escribir. La vista previa conserva los estados de aceptación del ensayo en su fecha y no reabre V1.

Se conservan clave IdContrato18|AAAA-MM-DD, corte y zona capturados, ventana inclusiva hasta corte + 30 días, repetición sin alterar notas ni estados terminales, recuperación manual y revisión explícita de compartición tras transferencia. Los 432 registros de negocio y una compartición manual adicional son inventarios históricos, sin nueva consulta remota.

## Comprobaciones locales

- Observación de solapamiento: 3/3 casos; módulos de Salesforce CLI local disponibles sin autenticar.
- Observador de recuperación: 4/4 casos.
- Nombres y compatibilidad de muestras: 8/8 casos con entradas anteriores y nuevas; peticiones y archivos simulados en memoria, sin ejecución remota. Incluyen reanudación sin duplicados, selección por IDs y rechazo de una cuenta ajena.
- Trazabilidad histórica: cuatro fuentes reconstruidas, huellas originales y formatos reproducidos; la matriz de reproducibilidad distingue los valores de core.autocrlf y los dos formatos del inventario.
- Revisión estática: sintaxis de 64 scripts Node y tres PowerShell; 118 XML bien formados, 162 JSON legibles, imports relativos y enlaces locales comprobados. No hay enlaces con fragmento de ancla en las guías actuales. Se conservan las concesiones y referencias técnicas de 98 metadatos XML y los 20 métodos Apex, sin ejecutarlos.
- Manifiesto de instalación: 36 miembros y API 65.0 sin cambios; manifiestos trasladados con el mismo contenido.
- Conversión local: status 0 y 42 archivos MDAPI en un directorio temporal externo al repositorio. El primer intento quedó bloqueado al escribir el log global de la CLI; el segundo deshabilitó log y telemetría solo para ese proceso, sin cambiar configuración. Persisten los avisos auxiliares de Get-CimInstance del lanzador. No se normalizaron ni reemplazaron evidencias históricas para obtener el resultado.
- git diff --check correcto e índice vacío. La carpeta .vscode preexistente se conserva fuera de estos cambios.

## Reproducibilidad comprobada sobre el cierre editorial publicado

Se crearon tres copias temporales limpias desde `cae3b454e3f991e8fd9b81734fb79f558ef8fd69`, sin clonación superficial y con los mismos once commits alcanzables que la copia de origen. Se aplicaron los archivos corregidos sin staging ni commits. Cada copia ejecutó ambos verificadores con el inventario LF y después CRLF.

| core.autocrlf efectivo | Inventario | Salida del verificador local | Evidencias por contenido | Bytes publicados iguales a la base | Bytes del checkout iguales a la base | Salida de trazabilidad | Fuentes reproducidas |
|---|---|---:|---|---|---|---:|---|
| Sin definir | LF | 0 | 175/175 | 175/175 | 175/175 | 0 | 4/4 |
| Sin definir | CRLF | 0 | 175/175 | 175/175 | 175/175 | 0 | 4/4 |
| false | LF | 0 | 175/175 | 175/175 | 175/175 | 0 | 4/4 |
| false | CRLF | 0 | 175/175 | 175/175 | 175/175 | 0 | 4/4 |
| true | LF | 0 | 175/175 | 175/175 | 0/175 | 0 | 4/4 |
| true | CRLF | 0 | 175/175 | 175/175 | 0/175 | 0 | 4/4 |

Con true, el checkout usa CRLF y los blobs de referencia usan LF; sus bytes difieren y su contenido N1 coincide. En la copia de trabajo original coinciden 168/175 huellas de bytes y 175/175 contenidos N1. Ninguno de sus 175 recibos se ha modificado durante la corrección.

Se añadió un campo JSON a `docs/evidencias-fase-4b/reversion-comprobacion.json` **solo en una copia desechable**. El verificador terminó con salida 1 y el diagnóstico `Recibo local alterado`, identificando esa ruta. El original quedó intacto. No se modificó el inventario para aceptar la alteración.

La primera matriz descubrió un falso positivo de espacios al usar inventario CRLF sin autocrlf. La comprobación de diferencias lo corrige con cr-at-eol solo para ese comando, conservando blank-at-eol, blank-at-eof y space-before-tab. La matriz completa de la tabla se ejecutó después de la corrección.

La configuración global y de sistema se aisló para los ensayos; los valores de autocrlf y las excepciones de propiedad de las copias se pasaron en el entorno de los procesos. No se modificó configuración Git del usuario ni de los repositorios. Los archivos .git/config de las copias mantuvieron sus bytes en los seis casos. La reproducción histórica aplica sus opciones de filtro únicamente a hash-object.

Las tres suites Node se ejecutaron de nuevo: 3/3 de solapamiento, 4/4 de recuperación y 8/8 de compatibilidad; **15/15 aprobadas, cero fallos**. Se comprobaron 118 XML, los siete manifiestos con API 65.0, las referencias de permisos y los enlaces de las guías. El manifiesto de instalación conserva 36 miembros.

La vista previa del generador produjo seis guías temporales y sus 72 enlaces relativos resolvieron a destinos existentes. Terminó con salida 0 y receiptsWritten=false; la ejecución sin --vista-previa terminó con salida 1 antes de escribir. Al adaptar esa vista previa se sustituyó una lectura privada por el recibo público equivalente y se corrigió un selector de título histórico obsoleto. No se ejecutó el generador sobre las guías vigentes.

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
