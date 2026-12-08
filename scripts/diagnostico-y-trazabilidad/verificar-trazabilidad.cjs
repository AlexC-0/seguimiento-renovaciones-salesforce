'use strict';
const fs = require('node:fs');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const path = require('node:path');
const { vigente } = require('../mantenimiento-editorial/rutas.cjs');
const root = path.resolve(__dirname, '../..');
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const gitArgs = ['-c', 'safe.directory=' + root.replaceAll('\\', '/')];
const gitOptions = { cwd: root, windowsHide: true, env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' } };
const git = (args, input) => cp.execFileSync('git', [...gitArgs, ...args], { ...gitOptions, input });
const config = cp.spawnSync('git', [...gitArgs, 'config', '--get', 'core.autocrlf'], { ...gitOptions, encoding: 'utf8' });
if (config.error) throw config.error;
if (config.status !== 0 && !(config.status === 1 && !config.stdout && !config.stderr)) {
  throw Error('No se pudo consultar core.autocrlf: ' + config.stderr);
}
const coreAutocrlf = config.status === 1 ? null : config.stdout.trim();
const evidence = JSON.parse(fs.readFileSync(path.join(root, 'docs/evidencias-revision-fase-3/trazabilidad-inicial.json'), 'utf8'));
const output = path.join(root, '.sf/mantenimiento-editorial/trazabilidad-reproducida.json');
function reconstruct(blob, format) {
  let text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(blob).replace(/\r\n/g, '\n');
  if (format.bom) throw Error('Este contraste no necesita reconstruir BOM.');
  if (!format.finalLf && text.endsWith('\n')) text = text.slice(0, -1);
  else if (format.finalLf && !text.endsWith('\n')) text += '\n';
  return Buffer.from(text.split('\n').map((line, i) => line + (format.crlfLines.includes(i + 1) ? '\r' : '')).join('\n'), 'utf8');
}
const results = evidence.sources.map(source => {
  // La pareja baseline:source.file identifica un blob histórico inmutable.
  // El nombre vigente se resuelve aparte y no interviene en sus hashes.
  const currentFile = vigente(source.file);
  if (!fs.existsSync(path.join(root, currentFile))) throw Error('Fuente vigente ausente: ' + currentFile);
  const blob = git(['show', evidence.baseline + ':' + source.file]);
  const original = reconstruct(blob, source.localBefore);
  const remote = reconstruct(blob, source.remoteBefore);
  const objectId = git(['rev-parse', evidence.baseline + ':' + source.file]).toString().trim();
  // El recibo documenta autocrlf=true y text/eol sin asignación explícita.
  // Estos valores afectan solo a esta simulación histórica, sin escribir config.
  const filteredObjectId = git(['-c', 'core.autocrlf=true', '-c', 'core.safecrlf=false',
    'hash-object', '--path=' + source.file, '--stdin'], original).toString().trim();
  return { file: source.file, currentFile, gitBlobSha256: hash(blob), originalBytesReconstructedSha256: hash(original), remoteBodyReconstructedSha256: hash(remote), originalReceiptsMatch: hash(original) === source.publishedHash && hash(original) === source.privateReceiptHash, remoteFormatMatchesObservation: hash(remote) === source.remoteBefore.sha256, normalizedContentMatches: source.gitBlob.contentSha256 === source.remoteBefore.contentSha256 && source.gitBlob.contentSha256 === source.localBefore.contentSha256, objectId, filteredObjectId, gitCleanReproducesPublishedBlob: objectId === filteredObjectId };
});
const result = { timestamp: new Date().toISOString(), baseline: evidence.baseline, coreAutocrlf,
  historicalFilter: { coreAutocrlf: 'true', coreSafecrlf: 'false', scope: 'Solo git hash-object histórico; sin -w' },
  attributes: git(['check-attr', 'text', 'eol', '--', ...results.map(x => x.file)]).toString().trim().split('\n'), method: 'Reconstrucción reproducible del formato observado a partir del blob Git inmutable; hash-object sin -w simula autocrlf=true y safecrlf=false únicamente en ese comando, sin escribir configuración, objetos ni índice. coreAutocrlf registra el entorno actual o null si está sin definir. No consulta el estado remoto actual ni sustituye el recibo de la lectura inicial.', results, pass: results.every(x => x.originalReceiptsMatch && x.remoteFormatMatchesObservation && x.normalizedContentMatches && x.gitCleanReproducesPublishedBlob) };
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ sources: results.length, originalHashesReproduced: results.every(x => x.originalReceiptsMatch), remoteFormattingReproduced: results.every(x => x.remoteFormatMatchesObservation), gitCleanReproducesPublishedBlobs: result.pass }));
if (!result.pass) process.exitCode = 1;
