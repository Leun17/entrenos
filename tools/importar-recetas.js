#!/usr/bin/env node
// Importador de recetas por lotes para www/recetario.js
//
// Uso:
//   node tools/importar-recetas.js lote.json            -> solo revisa y muestra el informe
//   node tools/importar-recetas.js lote.json --aplicar  -> además agrega las recetas válidas al final de recetario.js
//
// Formato de lote.json (una lista):
// [{
//   "nombre": "Pollo al limón",
//   "tipos": "CN",                      // D=desayuno C=comida N=cena S=snack
//   "minutos": 25, "emoji": "🍗", "porciones": 2,
//   "ingredientes": [["Pechuga de pollo cruda", 300], ["Limón", 30]],   // nombre EXACTO de www/alimentos.js y gramos
//   "pasos": ["…", "…"],
//   "fuente": { "nombre": "…", "url": "https://…", "licencia": "…" }   // obligatorio: de dónde sale y con qué permiso
// }]
//
// Reglas:
// - No se inventa nada: si un ingrediente no está en la base de alimentos la receta se descarta (se sugiere el más parecido).
// - Las calorías y macros NO se copian de la fuente: se calculan con www/alimentos.js (gramos × valores por 100 g).
// - Se comprueba que las kcal sean coherentes con 4·P + 4·C + 9·G (Atwater). Si se desvían más de 15 % se marca para revisar.
// - Duplicados: mismo nombre normalizado que una receta existente o del mismo lote.
// - Los IDs del catálogo son 'c' + posición, así que solo se agrega AL FINAL: los IDs existentes no cambian.
'use strict';
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..', 'www');
const cargar = (archivo, nombre) => { const ctx = {}; new Function('ctx', fs.readFileSync(path.join(RAIZ, archivo), 'utf8').replace(new RegExp('^const ' + nombre + '=', 'm'), 'ctx.' + nombre + '='))(ctx); return ctx[nombre]; };
const norm = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

const [, , archivoLote, ...flags] = process.argv;
if (!archivoLote) { console.error('Falta el archivo del lote. Uso: node tools/importar-recetas.js lote.json [--aplicar]'); process.exit(1); }
const aplicar = flags.includes('--aplicar');

const ALIMENTOS = cargar('alimentos.js', 'ALIMENTOS');
const RECETARIO = cargar('recetario.js', 'RECETARIO');
const A = new Map(ALIMENTOS.map(a => Array.isArray(a) ? [a[0], { n: a[0], kcal: a[1], p: a[2], c: a[3], g: a[4] }] : [a.n, a]));
const existentes = new Set(RECETARIO.map(r => norm(r[0])));
const lev = (a, b) => { const p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let prev = p[0]; p[0] = i; for (let j = 1; j <= b.length; j++) { const t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } } return p[b.length]; };
const parecido = n => { const q = norm(n); let mej = null, d = 1e9; for (const k of A.keys()) { const x = lev(q, norm(k)); if (x < d) { d = x; mej = k; } } return mej; };

let lote;
try { lote = JSON.parse(fs.readFileSync(archivoLote, 'utf8')); } catch (e) { console.error('No pude leer el lote:', e.message); process.exit(1); }
if (!Array.isArray(lote)) { console.error('El lote debe ser una lista de recetas.'); process.exit(1); }

const inf = { recibidas: lote.length, validas: [], descartadas: [], duplicadas: [], revisar: [] };
const vistosLote = new Set();
for (const [i, r] of lote.entries()) {
  const tag = `#${i + 1} ${r && r.nombre || '(sin nombre)'}`, err = [];
  if (!r || typeof r !== 'object') { inf.descartadas.push([tag, 'no es un objeto']); continue; }
  if (!r.nombre || String(r.nombre).length > 80) err.push('nombre vacío o muy largo');
  if (!/^[DCNS]{1,4}$/.test(r.tipos || '')) err.push('tipos debe usar D, C, N o S');
  if (!(r.porciones >= 1 && r.porciones <= 20)) err.push('porciones entre 1 y 20');
  if (!(r.minutos > 0 && r.minutos <= 600)) err.push('minutos entre 1 y 600');
  if (!Array.isArray(r.pasos) || !r.pasos.length || r.pasos.some(x => typeof x !== 'string' || !x.trim())) err.push('pasos vacíos');
  const f = r.fuente || {};
  if (!f.nombre || !f.licencia) err.push('falta fuente.nombre o fuente.licencia (no se importa sin permiso de uso)');
  if (f.url && !/^https:\/\//.test(f.url)) err.push('fuente.url debe empezar con https://');
  if (!Array.isArray(r.ingredientes) || !r.ingredientes.length) err.push('sin ingredientes');
  const tot = { kcal: 0, p: 0, c: 0, g: 0 };
  for (const it of r.ingredientes || []) {
    const [n, gr] = it || [];
    const a = A.get(n);
    if (!a) { err.push(`"${n}" no está en alimentos.js (¿quisiste decir "${parecido(n)}"?)`); continue; }
    if (!(gr > 0 && gr <= 2000)) { err.push(`gramos inválidos en "${n}"`); continue; }
    const k = gr / 100; tot.kcal += a.kcal * k; tot.p += a.p * k; tot.c += a.c * k; tot.g += a.g * k;
  }
  if (err.length) { inf.descartadas.push([tag, err.join('; ')]); continue; }
  const key = norm(r.nombre);
  if (existentes.has(key) || vistosLote.has(key)) { inf.duplicadas.push(tag); continue; }
  vistosLote.add(key);
  const pp = Object.fromEntries(Object.entries(tot).map(([k, v]) => [k, v / r.porciones]));
  const atw = 4 * pp.p + 4 * pp.c + 9 * pp.g, desv = pp.kcal ? Math.abs(atw - pp.kcal) / pp.kcal : 1;
  const fila = [String(r.nombre).trim(), r.tipos, Math.round(r.minutos), r.emoji || '🍽️', r.porciones, r.ingredientes.map(([n, gr]) => [n, Math.round(gr)]), r.pasos.map(x => x.trim()), { nombre: f.nombre, url: f.url || '', licencia: f.licencia }];
  inf.validas.push({ tag, fila, pp });
  if (desv > 0.15) inf.revisar.push(`${tag}: ${Math.round(pp.kcal)} kcal vs ${Math.round(atw)} por macros (${Math.round(desv * 100)} %)`);
}

console.log(`Recibidas: ${inf.recibidas}\nVálidas: ${inf.validas.length}\nDuplicadas: ${inf.duplicadas.length}\nDescartadas: ${inf.descartadas.length}\nPara revisar (kcal vs macros): ${inf.revisar.length}`);
inf.validas.forEach(v => console.log(`  ✓ ${v.tag}: ${Math.round(v.pp.kcal)} kcal · P ${Math.round(v.pp.p)} · C ${Math.round(v.pp.c)} · G ${Math.round(v.pp.g)} por porción`));
inf.duplicadas.forEach(t => console.log(`  ↺ duplicada: ${t}`));
inf.descartadas.forEach(([t, e]) => console.log(`  ✗ ${t}: ${e}`));
inf.revisar.forEach(t => console.log(`  ⚠ ${t}`));

if (aplicar && inf.validas.length) {
  const ruta = path.join(RAIZ, 'recetario.js');
  const src = fs.readFileSync(ruta, 'utf8');
  const fin = src.lastIndexOf('];');
  if (fin < 0) { console.error('No encontré el final de RECETARIO en recetario.js'); process.exit(1); }
  const antes = src.slice(0, fin).replace(/\s*$/, '');
  const nuevas = inf.validas.map(v => JSON.stringify(v.fila)).join(',\n');
  fs.writeFileSync(ruta, antes + (antes.endsWith(',') ? '\n' : ',\n') + nuevas + '\n' + src.slice(fin));
  console.log(`\nAgregadas ${inf.validas.length} recetas al final de www/recetario.js (IDs c${RECETARIO.length}…c${RECETARIO.length + inf.validas.length - 1}).`);
} else if (!aplicar) console.log('\nModo revisión: no se cambió nada. Agrega --aplicar para importar las válidas.');
