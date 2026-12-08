'use strict';

const funciones = Object.freeze({
  gestion: 'Muestras de gestión comercial',
  lotes: 'Muestra de procesamiento por lotes',
  solapamiento: 'Muestra de solapamiento y rechazo individual',
  recuperacion: 'Muestra de reversión y recuperación',
  vencimiento: 'Muestra de cambio de vencimiento y responsable'
});

function marcaMuestra(funcion, instante) {
  if (!Object.hasOwn(funciones, funcion)) throw Error('Función de muestra desconocida.');
  return funciones[funcion] + ' - ' + instante;
}

function aliasComercial(actor) {
  if (!['A', 'B'].includes(actor)) throw Error('Actor comercial desconocido.');
  return 'comer_' + actor.toLowerCase();
}

// Reconocimiento descriptivo; nunca autoriza operar sobre un usuario.
// Las escrituras siguen exigiendo su Id y el inventario privado original.
function esUsuarioMuestra(usuario) {
  return /^(p06f2[ab]|comer_[ab])$/i.test(usuario.Alias || '') ||
    /^(P06 F2 Comercial [AB]|Comercial de muestra [AB])$/.test(usuario.LastName || '');
}

function esRechazoIndividual(mensaje) {
  return String(mensaje).includes('P06_F4A_RECHAZO_INDIVIDUAL') ||
    String(mensaje).includes('Rechazo individual de creación:');
}

function esRechazoAuditoria(mensaje) {
  return String(mensaje).includes('P06_F4B_RechazoAuditoria') ||
    String(mensaje).includes('Rechazo de auditoría de creación:');
}

module.exports = { marcaMuestra, aliasComercial, esUsuarioMuestra, esRechazoIndividual, esRechazoAuditoria };
