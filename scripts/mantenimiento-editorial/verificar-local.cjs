'use strict';
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { correspondencias, vigente } = require('./rutas.cjs');
const root = path.resolve(__dirname, '../..');
const resolve = file => path.join(root, file);
const read = file => fs.readFileSync(resolve(file), 'utf8');
const git = args => cp.execFileSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true });
const walk = dir => fs.readdirSync(resolve(dir), { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(dir + '/' + entry.name) : [dir + '/' + entry.name]);
const files = ['AGENTS.md', 'README.md', 'sfdx-project.json', ...['docs', 'force-app', 'manifest', 'scripts'].flatMap(walk)];

const evidenceBaseline = '184d17228c338586c78aef2432f3380ff848b22d';
const publishedReference = git(['rev-parse', 'HEAD']).trim();
const evidencePaths = reference => git(['ls-tree', '-r', '--name-only', '-z', reference, '--', 'docs'])
  .split('\0').filter(file => file.startsWith('docs/evidencias')).sort();
const expectedPaths = evidencePaths(evidenceBaseline);
assert.equal(expectedPaths.length, 175);
assert.equal(expectedPaths.filter(file => file.endsWith('.json')).length, 161);
const inventory = read('docs/INVENTARIO-EVIDENCIAS.sha256').trimEnd().split(/\r?\n/).map(line => {
  const match = /^([a-f0-9]{64}) {2}(docs\/evidencias\S+)$/.exec(line);
  assert.ok(match, 'Línea de inventario inválida');
  return { hash: match[1], file: match[2] };
});
assert.equal(inventory.length, 175);
assert.equal(new Set(inventory.map(x => x.file)).size, 175);
assert.equal(inventory.filter(x => x.file.endsWith('.json')).length, 161);
assert.deepEqual(inventory.map(x => x.file).sort(), expectedPaths, 'Rutas del inventario distintas de la base');
assert.deepEqual(evidencePaths(publishedReference), expectedPaths, 'Rutas publicadas distintas de la base');
assert.deepEqual(files.filter(x => x.startsWith('docs/evidencias')).sort(), expectedPaths, 'Rutas locales distintas de la base');

// cat-file devuelve bytes de blobs, sin filtros del checkout ni conversión de texto.
function readBlobs(references) {
  const output = cp.execFileSync('git', ['cat-file', '--batch'], {
    cwd: root, windowsHide: true, input: references.join('\n') + '\n', maxBuffer: 64 * 1024 * 1024
  });
  let offset = 0;
  return references.map(reference => {
    const end = output.indexOf(10, offset);
    const header = output.subarray(offset, end).toString('ascii');
    const match = /^[a-f0-9]+ blob (\d+)$/.exec(header);
    assert.ok(match, 'Blob no disponible: ' + reference);
    offset = end + 1;
    const bytes = output.subarray(offset, offset + Number(match[1]));
    assert.equal(bytes.length, Number(match[1]));
    offset += bytes.length;
    assert.equal(output[offset++], 10);
    return bytes;
  });
}
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
// N1 tolera exclusivamente CRLF frente a LF. Conserva BOM, espacios, Unicode,
// saltos CR aislados y el salto final. No aplica N2 ni vuelve a serializar JSON.
const contentHash = bytes => sha256(new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
  .decode(bytes).replace(/\r\n/g, '\n'));
const blobs = readBlobs([evidenceBaseline, publishedReference].flatMap(reference => inventory.map(x => reference + ':' + x.file)));
let publishedRawMatches = 0, workingRawMatches = 0;
for (const [index, item] of inventory.entries()) {
  const baseline = blobs[index], published = blobs[index + inventory.length];
  const working = fs.readFileSync(resolve(item.file));
  assert.equal(sha256(baseline), item.hash, 'Huella de inventario distinta del blob base: ' + item.file);
  assert.equal(contentHash(published), contentHash(baseline), 'Recibo publicado alterado: ' + item.file);
  assert.equal(contentHash(working), contentHash(baseline), 'Recibo local alterado: ' + item.file);
  if (sha256(published) === item.hash) publishedRawMatches++;
  if (sha256(working) === item.hash) workingRawMatches++;
}

for (const [old, current] of Object.entries(correspondencias)) {
  assert.equal(fs.existsSync(resolve(old)), false, 'Ruta antigua aún presente: ' + old);
  assert.ok(fs.existsSync(resolve(current)), current);
}

const scripts = files.filter(x => x.endsWith('.cjs'));
let imports = 0;
for (const file of scripts) {
  cp.execFileSync(process.execPath, ['--check', resolve(file)], { windowsHide: true, stdio: 'pipe' });
  for (const match of read(file).matchAll(/require\(['"](\.\.?\/[^'"]+)['"]\)/g)) {
    assert.ok(fs.existsSync(path.resolve(path.dirname(resolve(file)), match[1])), file + ': ' + match[1]);
    imports++;
  }
}

const json = files.filter(x => x.endsWith('.json'));
for (const file of json) JSON.parse(read(file).replace(/^\uFEFF/, ''));

function anchors(file) {
  const counts = new Map();
  return new Set([...read(file).matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)].map(match => {
    const slug = match[1].toLowerCase().replace(/<[^>]*>/g, '').replace(/[^\p{L}\p{N}\p{M}_\-\s]/gu, '').replace(/\s/g, '-');
    const count = counts.get(slug) || 0;
    counts.set(slug, count + 1);
    return slug + (count ? '-' + count : '');
  }));
}
let links = 0, fragments = 0;
for (const file of files.filter(x => x.endsWith('.md'))) {
  for (const match of read(file).matchAll(/\[[^\]\n]+\]\(([^)\n]+)\)/g)) {
    const target = match[1].replace(/^<|>$/g, '');
    if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
    const [url, fragment] = target.split('#');
    const destination = path.resolve(path.dirname(resolve(file)), decodeURIComponent(url || path.basename(file)));
    assert.ok(destination.startsWith(root + path.sep), 'Enlace fuera del repositorio: ' + file);
    assert.ok(fs.existsSync(destination), file + ': ' + target);
    links++;
    if (fragment && destination.endsWith('.md')) {
      assert.ok(anchors(path.relative(root, destination)).has(decodeURIComponent(fragment)), file + ': #' + fragment);
      fragments++;
    }
  }
}

const manifest = read('manifest/instalacion-v1.xml');
const members = [...manifest.matchAll(/<members>([^<]+)<\/members>/g)].map(x => x[1]);
assert.equal(members.length, 36);
assert.match(manifest, /<version>65\.0<\/version>/);
assert.equal(manifest.replace(/\r\n/g, '\n'), git(['show', '184d17228c338586c78aef2432f3380ff848b22d:manifest/instalacion-v1.xml']).replace(/\r\n/g, '\n'));
for (const [old, current] of Object.entries(correspondencias).filter(([x]) => x.startsWith('manifest/'))) {
  assert.equal(read(current).replace(/\r\n/g, '\n'), git(['show', '184d17228c338586c78aef2432f3380ff848b22d:' + old]).replace(/\r\n/g, '\n'));
}
assert.equal(files.filter(file => file.startsWith('manifest/') && file.endsWith('.xml')).length, 7);

const customPermissions = files.filter(file => file.startsWith('force-app/main/default/customPermissions/'))
  .map(file => path.basename(file, '.customPermission-meta.xml'));
const permissionSets = files.filter(file => file.startsWith('force-app/main/default/permissionsets/'))
  .map(file => path.basename(file, '.permissionset-meta.xml'));
const guides = ['AGENTS.md', 'README.md', 'docs/USO.md', 'docs/ACCESO.md', 'docs/MODELO_DATOS.md', 'docs/PROJECT_BRIEF.md'];
for (const file of guides) {
  for (const match of read(file).matchAll(/[\p{L}\p{N}_]+_(?:Reasignar|ProcesarRenovaciones)\b/gu)) {
    assert.ok(customPermissions.includes(match[0]), file + ': permiso personalizado inexistente: ' + match[0]);
  }
  for (const name of ['P06_Comercial', 'P06_Coordinacion', 'P06_OperadorRenovaciones', 'P06_VerificacionModelo']) {
    if (read(file).includes(name)) assert.ok(permissionSets.includes(name), 'Conjunto de permisos inexistente: ' + name);
  }
}
for (const file of ['AGENTS.md', 'docs/ACCESO.md']) assert.ok(read(file).includes('P06_Reasignar'), file);

const testFile = 'force-app/main/default/classes/RenovacionesTest.cls';
const beforeTest = git(['show', '184d17228c338586c78aef2432f3380ff848b22d:' + testFile]);
const methods = text => [...text.matchAll(/@IsTest\s+static void (\w+)\(/g)].map(x => x[1]);
assert.equal(methods(read(testFile)).length, 20);
assert.deepEqual(methods(read(testFile)), methods(beforeTest));
assert.equal([...read(testFile).matchAll(/Assert\.\w+\(/g)].length, [...beforeTest.matchAll(/Assert\.\w+\(/g)].length);
const aliases = [...read(testFile).matchAll(/usuario\('([^']+)'\)/g)].map(x => x[1]);
const actorBlock = read(testFile).match(/for \(String alias : new List<String>\{([^}]+)\}/)[1];
for (const alias of aliases) assert.ok(actorBlock.includes("'" + alias + "'"), 'Alias sin actor: ' + alias);

// Los metadatos conservan concesiones, fórmulas, API y referencias. Solo se
// omiten los elementos de presentación autorizados antes de comparar.
let metadata = 0;
for (const file of files.filter(x => x.startsWith('force-app/') && x.endsWith('.xml'))) {
  const original = git(['show', '184d17228c338586c78aef2432f3380ff848b22d:' + file]);
  const comparable = text => {
    text = text.replace(/\r\n/g, '\n').replace(/<(label|description)>[^<]*<\/\1>/g, '');
    if (/\/(groups|roles)\//.test(file)) text = text.replace(/<name>[^<]*<\/name>/g, '');
    return text;
  };
  assert.equal(comparable(read(file)), comparable(original), 'Cambio funcional de metadatos: ' + file);
  metadata++;
}
for (const file of ['classes/IdentidadRenovacion.cls', 'classes/LoteRenovaciones.cls', 'triggers/ValidarIdentidadRenovacion.trigger']) {
  const full = 'force-app/main/default/' + file;
  assert.equal(read(full).replace(/\r\n/g, '\n'), git(['show', '184d17228c338586c78aef2432f3380ff848b22d:' + full]).replace(/\r\n/g, '\n'));
}
const service = 'force-app/main/default/classes/ServicioRenovaciones.cls';
const withoutStrings = text => text.replace(/'([^'\\]|\\.)*'/g, "''").replace(/\r\n/g, '\n');
assert.equal(withoutStrings(read(service)), withoutStrings(git(['show', '184d17228c338586c78aef2432f3380ff848b22d:' + service])));

// cr-at-eol admite CRLF también sin autocrlf; conserva los controles de espacios.
git(['-c', 'core.safecrlf=false', '-c', 'core.whitespace=blank-at-eol,blank-at-eof,space-before-tab,cr-at-eol', 'diff', '--check']);
assert.equal(git(['diff', '--cached', '--name-only']).trim(), '', 'Índice modificado');
console.log(JSON.stringify({ evidenceBaseline, publishedReference, evidenceFiles: inventory.length, evidenceJson: 161,
  inventoryBlobHashesMatch: true, publishedEvidenceMatches: true, workingEvidenceMatches: true,
  evidenceContentComparison: 'UTF-8 estricto; solo CRLF a LF (N1)', publishedRawMatches, workingRawMatches,
  scriptSyntax: scripts.length, relativeImports: imports, parsedJson: json.length, links, fragments,
  metadataReferencesAndGrantsUnchanged: metadata, manifestMembers: members.length, apiVersion: '65.0',
  apexMethodsPreserved: 20, apexTestsRun: false, processingLogicUnchanged: true,
  gitDiffCheck: true, indexEmpty: true, manifestsChecked: 7, permissionReferencesChecked: true,
  pathCorrespondences: Object.keys(correspondencias).length, pass: true }, null, 2));
