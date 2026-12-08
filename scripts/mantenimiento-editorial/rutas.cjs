'use strict';

// Los recibos conservan las rutas de su fecha de emisión. Solo se resuelve
// aquí la lectura de archivos de trabajo; git show mantiene SHA:ruta original.
const correspondencias = Object.freeze({
  'docs/FASE-1B.md': 'docs/COMPROBACION-MODELO.md',
  'docs/FASE-2.md': 'docs/GESTION-COMERCIAL.md',
  'docs/FASE-3.md': 'docs/PROCESAMIENTO-POR-LOTES.md',
  'docs/REVISION-FASE-3.md': 'docs/DIAGNOSTICO-Y-TRAZABILIDAD.md',
  'docs/DECISIONES-FASE-3.md': 'docs/DECISIONES-PROCESAMIENTO.md',
  'docs/FASE-4A.md': 'docs/SOLAPAMIENTO-Y-RECHAZO-INDIVIDUAL.md',
  'docs/FASE-4B.md': 'docs/REVERSION-ABORTO-Y-RECUPERACION.md',
  'docs/FASE-5.md': 'docs/CAMBIOS-DE-VENCIMIENTO-Y-RESPONSABLE.md',
  'scripts/fase-1b': 'scripts/comprobacion-modelo',
  'scripts/fase-2': 'scripts/gestion-comercial',
  'scripts/fase-3': 'scripts/procesamiento-por-lotes',
  'scripts/revision-fase-3': 'scripts/diagnostico-y-trazabilidad',
  'scripts/fase-4a': 'scripts/solapamiento-y-rechazo',
  'scripts/fase-4b': 'scripts/reversion-y-recuperacion',
  'scripts/fase-5': 'scripts/cambios-vencimiento-responsable',
  'manifest/modelo-p06.xml': 'manifest/modelo-datos.xml',
  'manifest/verificacion-p06.xml': 'manifest/verificacion-modelo.xml',
  'manifest/fase-2.xml': 'manifest/gestion-comercial.xml',
  'manifest/fase-2-navegacion.xml': 'manifest/navegacion-informes.xml',
  'manifest/fase-3.xml': 'manifest/procesamiento-por-lotes.xml',
  'manifest/revision-fase-3.xml': 'manifest/diagnostico-reconciliacion.xml'
});

function vigente(archivo) {
  const normalizado = archivo.replaceAll('\\', '/');
  for (const [anterior, actual] of Object.entries(correspondencias)) {
    if (normalizado === anterior || normalizado.startsWith(anterior + '/')) {
      return actual + normalizado.slice(anterior.length);
    }
  }
  return normalizado;
}

module.exports = { correspondencias, vigente };
