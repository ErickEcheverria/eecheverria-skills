#!/usr/bin/env node
// Valida un plan de horas y lo convierte en la cola que consume clockify-rastreador.js.
// Uso: node clockify-cola.mjs plan.json [carpeta-salida]
// plan.json: [{ "fecha": "2026-12-21", "inicio": "07:52", "fin": "08:06",
//               "key": "DPB-5930", "etiqueta": "Historia", "titulo": "COMO … QUIERO … PARA …" }]
// Escribe un cola-<fecha>.txt por día e imprime su hash, para comprobar en la página que se copió bien.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ALMUERZO = [13 * 60, 14 * 60];
const MINIMO = 7;

const [archivo, salida = '.'] = process.argv.slice(2);
if (!archivo) {
  console.error('Uso: node clockify-cola.mjs plan.json [carpeta-salida]');
  process.exit(2);
}

const minutos = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
const horas = (m) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} m`;
const plan = JSON.parse(readFileSync(archivo, 'utf8'));
const errores = [];
const dias = new Map();

for (const e of plan) {
  const quien = `${e.fecha} ${e.key}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.fecha)) errores.push(`${quien}: fecha inválida`);
  if (!/^[A-Z]+-\d+$/.test(e.key)) errores.push(`${quien}: key inválido`);
  if (![e.inicio, e.fin].every((h) => /^\d{2}:\d{2}$/.test(h))) errores.push(`${quien}: hora inválida`);
  if (!['Historia', 'Error'].includes(e.etiqueta)) errores.push(`${quien}: etiqueta «${e.etiqueta}»`);
  if (!e.titulo || /[\n|`\\]|\$\{/.test(e.titulo)) errores.push(`${quien}: título vacío o con \` \\ | \${ o salto de línea`);
  if ([0, 6].includes(new Date(`${e.fecha}T12:00:00Z`).getUTCDay())) errores.push(`${quien}: cae en fin de semana`);
  const [a, b] = [minutos(e.inicio), minutos(e.fin)];
  if (b - a < MINIMO) errores.push(`${quien}: dura ${b - a} min`);
  if (a < ALMUERZO[1] && b > ALMUERZO[0]) errores.push(`${quien}: ocupa el almuerzo`);
  if (!dias.has(e.fecha)) dias.set(e.fecha, []);
  dias.get(e.fecha).push(e);
}

for (const [fecha, lista] of dias) {
  lista.sort((x, y) => minutos(x.inicio) - minutos(y.inicio));
  lista.slice(1).forEach((e, i) => {
    if (minutos(e.inicio) < minutos(lista[i].fin)) errores.push(`${fecha}: ${e.key} se solapa con ${lista[i].key}`);
  });
}

if (errores.length) {
  console.error(errores.join('\n'));
  process.exit(1);
}

mkdirSync(salida, { recursive: true });
let total = 0;
for (const [fecha, lista] of [...dias].sort()) {
  const texto = lista.map((e) => [e.fecha, e.inicio, e.fin, e.key, e.etiqueta, e.titulo].join('|')).join('\n');
  const suma = lista.reduce((s, e) => s + minutos(e.fin) - minutos(e.inicio), 0);
  total += suma;
  writeFileSync(join(salida, `cola-${fecha}.txt`), texto);
  const hash = createHash('sha256').update(texto, 'utf8').digest('hex').slice(0, 16);
  console.log(`${fecha}  ${lista.length} entradas  ${horas(suma)}  hash ${hash}`);
}
console.log(`Total  ${plan.length} entradas  ${horas(total)}`);
