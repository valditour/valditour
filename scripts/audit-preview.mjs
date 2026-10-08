import fs from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {chromium} from '@playwright/test';

const origin = process.env.VALDITOUR_PREVIEW_URL || 'http://127.0.0.1:4173';
const widths = [320, 360, 390, 768, 1366, 1920];
const paths = ['/', '/explorar/', '/lugares/castillo-niebla/', '/eventos/', '/rutas/', '/planificar/', '/favoritos/', '/privacidad/'];
const browser = await chromium.launch();
const findings = [];
const measurements = [];
try {
  for (const width of widths) {
    const context = await browser.newContext({viewport: {width, height: 900}});
    const page = await context.newPage();
    const homeScripts = new Map();
    const pending = [];
    page.on('response', response => {
      if (new URL(page.url()).pathname === '/' && response.request().resourceType() === 'script') {
        pending.push(response.body().then(body => homeScripts.set(response.url(), gzipSync(body).length)).catch(() => {}));
      }
    });
    for (const path of paths) {
      const response = await page.goto(origin + path, {waitUntil: 'networkidle'});
      const initial = await page.evaluate(() => ({
        encodedBytes: globalThis.performance.getEntriesByType('resource').reduce((sum, entry) => sum + (entry.encodedBodySize || 0), 0) + (globalThis.performance.getEntriesByType('navigation')[0]?.encodedBodySize || 0),
        mapLoaded: globalThis.performance.getEntriesByType('resource').some(entry => entry.name.includes('tile.openstreetmap.org'))
      }));
      // La carga diferida fuera de pantalla no es una imagen rota. Solicitar y
      // decodificar las imágenes para comprobarlas después de medir el inicio.
      await page.locator('img').evaluateAll(async images => {
        for (const img of images) img.loading = 'eager';
        await Promise.all(images.map(img => img.decode().catch(() => {})));
      });
      const layout = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > globalThis.innerWidth,
        brokenImages: Array.from(document.images).filter(img => !img.complete || img.naturalWidth === 0).map(img => img.src)
      }));
      const result = {...initial, ...layout};
      if (response?.status() !== 200 || result.overflow || result.brokenImages.length) findings.push({width, path, status: response?.status(), ...result});
      if (path === '/') {
        await Promise.all(pending);
        measurements.push({width, encodedBytesLocal: result.encodedBytes, javascriptGzipEstimateBytes: Array.from(homeScripts.values()).reduce((sum, bytes) => sum + bytes, 0), mapLoadedInitially: result.mapLoaded});
      }
    }
    await context.close();
    console.log(`Reflujo y recursos: ${width}px revisado.`);
  }
} finally {
  await browser.close();
}
const result = {origin, note: 'Chromium local, contexto vacío por ancho; JS estimado con gzip. No equivale a transferencia de Vercel ni a Lighthouse o métricas de campo.', pagesChecked: paths.length * widths.length, widths, findings, measurements};
await fs.mkdir('docs/validacion', {recursive: true});
await fs.writeFile('docs/validacion/reflujo-y-recursos.json', JSON.stringify(result, null, 2) + '\n');
if (findings.length || measurements.some(m => m.mapLoadedInitially)) process.exitCode = 1;
console.log(`${result.pagesChecked} vistas comprobadas; ${findings.length} incidencias.`);
