'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { marcaMuestra, aliasComercial, esUsuarioMuestra, esRechazoIndividual, esRechazoAuditoria } = require('./nombres.cjs');
const root = path.resolve(__dirname, '../..');

test('las muestras nuevas describen su función y los alias caben en Salesforce', () => {
  for (const funcion of ['gestion', 'lotes', 'solapamiento', 'recuperacion', 'vencimiento']) {
    assert.match(marcaMuestra(funcion, '2026-12-08'), /^Muestras? de /);
    assert.doesNotMatch(marcaMuestra(funcion, '2026-12-08'), /P06|F[1-5]/);
  }
  assert.equal(aliasComercial('A'), 'comer_a');
  assert.equal(aliasComercial('B'), 'comer_b');
  assert.throws(() => aliasComercial('C'));
  assert.throws(() => marcaMuestra('ajena', 'fecha'));
});

test('el reconocimiento admite los formatos anterior y nuevo y excluye nombres parecidos', () => {
  for (const usuario of [
    { Alias: 'p06f2a' }, { Alias: 'p06f2b' }, { LastName: 'P06 F2 Comercial A' },
    { Alias: 'comer_a' }, { Alias: 'comer_b' }, { LastName: 'Comercial de muestra B' }
  ]) assert.equal(esUsuarioMuestra(usuario), true);
  for (const usuario of [
    {}, { Alias: 'p06f2otro' }, { Alias: 'comer_c' },
    { LastName: 'P06 F2 Comercial Ajeno' }, { LastName: 'Comercial de muestra B ajeno' }
  ]) assert.equal(esUsuarioMuestra(usuario), false);
});

test('los diagnósticos admiten mensajes históricos y funcionales sin aceptar otros errores', () => {
  for (const mensaje of ['P06_F4A_RECHAZO_INDIVIDUAL: ensayo', 'Rechazo individual de creación: ensayo']) {
    assert.equal(esRechazoIndividual(mensaje), true);
    assert.equal(esRechazoAuditoria(mensaje), false);
  }
  for (const mensaje of ['P06_F4B_RechazoAuditoria: ensayo', 'Rechazo de auditoría de creación: ensayo']) {
    assert.equal(esRechazoAuditoria(mensaje), true);
    assert.equal(esRechazoIndividual(mensaje), false);
  }
  assert.equal(esRechazoIndividual('Otro error de validación'), false);
  assert.equal(esRechazoAuditoria('Otro error de validación'), false);
});

async function prepararGestion(state) {
  const inicial = state ? JSON.stringify(state) : null;
  const requests = [], writes = [];
  const salesforce = {
    root, privateDir: '/inventario-controlado',
    connectP06: async () => ({ request: async request => {
      requests.push(request);
      return { success: true, id: 'muestra-' + requests.length };
    } }),
    readPrivate: name => {
      if (name === 'configuracion.json') return { technicalUserId: 'operador-controlado' };
      if (name === 'usuarios.json') return { users: [{ actor: 'A', id: 'comercial-a' }, { actor: 'B', id: 'comercial-b' }] };
      if (name === 'fixtures.json') return state;
      throw Error('Lectura inesperada: ' + name);
    },
    writePrivate: (name, value) => { writes.push(name); state = value; },
    reportError: error => { throw error; }
  };
  const fakeFs = {
    existsSync: file => file.endsWith('historicos-antes.json') || (file.endsWith('fixtures.json') && inicial !== null),
    readFileSync: file => {
      assert.equal(file, path.join(root, 'docs/evidencias-fase-1b.json'));
      return JSON.stringify({ comprobacionesFuncionales: { registrosCreados: Array(19).fill({}) } });
    },
    writeFileSync: (file, value) => writes.push({ file, value })
  };
  await vm.runInNewContext(fs.readFileSync(path.join(root, 'scripts/gestion-comercial/preparar-fixtures.cjs'), 'utf8'), {
    require: name => name === './salesforce.cjs' ? salesforce :
      name === '../muestras/nombres.cjs' ? { marcaMuestra } : name === 'node:fs' ? fakeFs : require(name),
    process: { argv: ['node', 'preparar-fixtures.cjs', 'destino-controlado'] }, console: { log() {} }
  });
  return { state, requests, writes, inicial };
}

for (const tag of ['P06-F2-1795000000000', marcaMuestra('gestion', 1795000000000)]) {
  test('reanudar un inventario conserva su marca y evita duplicados: ' + tag, async () => {
    const keys = ['a_pendiente', 'a_en_curso', 'a_atrasado', 'a_cerrado', 'a_descartado', 'a_inactivo',
      'a_fecha_distinta', 'b_pendiente', 'b_en_curso', 'cambio_contrato', 'reasignacion', 'borrado_desechable'];
    const map = { cuenta_A: 'cuenta-a', cuenta_B: 'cuenta-b', ejecucion: 'ejecucion', incidencia: 'incidencia' };
    for (const key of keys) {
      map[key] = 'seguimiento-' + key;
      map['contrato_' + key] = 'contrato-' + key;
      map[key + '_estado_preparado'] = true;
    }
    const state = { tag, cut: '2026-11-24', records: [{ objeto: 'Account', id: 'cuenta-a', funcion: 'cuenta_A' }], map };
    const result = await prepararGestion(state);
    assert.equal(JSON.stringify(result.state), result.inicial);
    assert.equal(result.requests.length, 0);
    assert.equal(result.writes.filter(x => typeof x === 'string').length, 0);
    const published = JSON.parse(result.writes[0].value);
    assert.equal(published.marca, tag);
    assert.deepEqual(published.registros, state.records);
  });
}

test('el generador comercial nuevo mantiene mapas e identidad contrato-fecha', async () => {
  const { state, requests } = await prepararGestion(null);
  const payloads = requests.filter(x => x.method === 'POST').map(x => ({ url: x.url, data: JSON.parse(x.body) }));
  assert.match(state.tag, /^Muestras de gestión comercial - /);
  assert.equal(payloads.filter(x => x.url.endsWith('/Account')).length, 2);
  assert.equal(payloads.filter(x => x.url.endsWith('/ContratoComercial__c')).length, 12);
  for (const { data } of payloads.filter(x => x.url.endsWith('/SeguimientoRenovacion__c'))) {
    assert.equal(data.ClaveIdentidad__c, data.Contrato__c + '|' + data.FechaVencimientoCapturada__c);
  }
  assert.ok(state.map.contrato_a_pendiente);
  assert.equal(payloads.find(x => x.url.endsWith('/IncidenciaRenovacion__c')).data.CodigoError__c, 'MUESTRA_ACCESO_COMERCIAL');
});

test('el lanzamiento por lotes selecciona los mismos IDs con ambas marcas y rechaza cuentas ajenas', async () => {
  for (const tag of ['P06-F3-20261124120000', marcaMuestra('lotes', '2026-11-24T12:00:00Z')]) {
    for (const ajeno of [false, true]) {
      const state = { tag, cut: '2026-11-24', timezone: 'Europe/Madrid', accountId: 'cuenta-muestra',
        runs: {}, contracts: Array.from({ length: 124 }, (_, i) => ({ id: String(i + 1).padStart(18, '0') })) };
      const writes = [], queries = [];
      const rows = state.contracts.map((x, i) => ({ Id: x.id,
        Cuenta__c: ajeno && i === 0 ? 'cuenta-ajena' : state.accountId,
        Estado__c: i < 120 ? 'Activo' : 'Borrador', FechaVencimiento__c: state.cut }));
      const salesforce = { root, privateDir: '/inventario-controlado', readState: () => state,
        writeState: (name, value) => writes.push({ name, value }), reportError: error => { throw error; },
        connectP06: async () => ({ query: async query => {
          queries.push(query);
          return { records: query.includes('FROM ContratoComercial__c') ? rows : [] };
        } }) };
      const operation = vm.runInNewContext(fs.readFileSync(path.join(root, 'scripts/procesamiento-por-lotes/preparar-lanzamiento.cjs'), 'utf8'), {
        require: name => name === './salesforce.cjs' ? salesforce : name === 'node:fs' ? {
          readFileSync: file => {
            assert.equal(file, path.join(root, 'scripts/procesamiento-por-lotes/lanzar-renovaciones.apex'));
            return fs.readFileSync(file, 'utf8');
          }, writeFileSync: (file, value) => writes.push({ file, value })
        } : require(name),
        Date: class extends Date { constructor(...args) { super(...(args.length ? args : ['2026-11-24T12:00:00Z'])); } },
        process: { argv: ['node', 'preparar-lanzamiento.cjs', 'destino-controlado', 'primero'] }, console: { log() {} }
      });
      if (ajeno) {
        await assert.rejects(operation, /registros ajenos/);
        assert.equal(writes.length, 0);
      } else {
        await operation;
        assert.equal(state.tag, tag);
        const receipt = JSON.parse(writes.find(x => x.file?.endsWith('previo-primero.json')).value);
        assert.deepEqual(receipt.contractIds, state.contracts.map(x => x.id));
        assert.equal(receipt.candidateIds.length, 120);
        for (const query of queries) for (const contract of state.contracts) assert.ok(query.includes("'" + contract.id + "'"));
      }
    }
  }
});

test('los conjuntos de recuperación y vencimiento conservan la protección de inventario', async () => {
  for (const folder of ['reversion-y-recuperacion', 'cambios-vencimiento-responsable']) {
    for (const oldName of ['P06 F5 vencimientos fecha', marcaMuestra('vencimiento', 'fecha')]) {
      const state = { groups: { vencimientos: { account: 'cuenta-inventariada', name: oldName } } };
      const module = { exports: {} };
      vm.runInNewContext(fs.readFileSync(path.join(root, 'scripts', folder, 'preparar.cjs'), 'utf8'), {
        require: name => name === './comun.cjs' ? { read: () => state } : { marcaMuestra }, module
      });
      await assert.rejects(module.exports.prepare({}, 'vencimientos', 2), /El conjunto ya existe/);
      assert.equal(state.groups.vencimientos.account, 'cuenta-inventariada');
    }
  }
});
