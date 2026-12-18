import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const DATOS_VALIDOS = {
  fecha: '2026-12-18',
  patente: 'ABCD-123',
  marca: 'Toyota',
  modelo: 'Hilux',
  anio: '2020',
  kmActual: '45000',
  kmProxima: '50000',
  viscosidad: '15W-40',
  tipoAceite: 'Sintético',
};

async function llenarFormulario(page: Page, overrides: Partial<typeof DATOS_VALIDOS> = {}) {
  const datos = { ...DATOS_VALIDOS, ...overrides };
  await page.fill('#f-fecha', datos.fecha);
  await page.fill('#f-patente', datos.patente);
  await page.fill('#f-marca', datos.marca);
  await page.fill('#f-modelo', datos.modelo);
  await page.fill('#f-anio', datos.anio);
  await page.fill('#f-km-actual', datos.kmActual);
  await page.fill('#f-km-proxima', datos.kmProxima);
  await page.fill('#f-viscosidad', datos.viscosidad);
  await page.selectOption('#f-tipo-aceite', datos.tipoAceite);
}

test.describe('Tarjeta de Mantenimiento', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/mantencion');
  });

  test('muestra el formulario, la vista previa y la meta noindex', async ({ page }) => {
    await expect(page.locator('#form-mantencion')).toBeVisible();
    await expect(page.locator('#tarjeta')).toBeVisible();
    await expect(page.locator('#btn-pdf')).toBeVisible();
    await expect(page.locator('#btn-png')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('la vista previa refleja los valores ingresados', async ({ page }) => {
    await llenarFormulario(page);
    await expect(page.locator('#pv-fecha')).toHaveText('18/12/2026');
    await expect(page.locator('#pv-patente')).toHaveText('ABCD-123');
    await expect(page.locator('#pv-vehiculo')).toHaveText('Toyota Hilux 2020');
    await expect(page.locator('#pv-km-actual')).toHaveText('45000 km');
    await expect(page.locator('#pv-km-proxima')).toHaveText('50000 km');
    await expect(page.locator('#pv-viscosidad')).toHaveText('15W-40');
    await expect(page.locator('#pv-tipo-aceite')).toHaveText('Sintético');
  });

  test('la patente se normaliza a mayúsculas', async ({ page }) => {
    await page.fill('#f-patente', 'abcd-123');
    await expect(page.locator('#f-patente')).toHaveValue('ABCD-123');
    await expect(page.locator('#pv-patente')).toHaveText('ABCD-123');
  });

  test('campos vacíos bloquean la generación y muestran errores', async ({ page }) => {
    await page.click('#btn-pdf');
    await expect(page.locator('#e-fecha')).toBeVisible();
    await expect(page.locator('#e-patente')).toBeVisible();
    await expect(page.locator('#e-marca')).toBeVisible();
    await expect(page.locator('#e-modelo')).toBeVisible();
    await expect(page.locator('#e-anio')).toBeVisible();
    await expect(page.locator('#e-km-actual')).toBeVisible();
    await expect(page.locator('#e-km-proxima')).toBeVisible();
    await expect(page.locator('#e-viscosidad')).toBeVisible();
    await expect(page.locator('#e-tipo-aceite')).toBeVisible();
    await expect(page.locator('#estado')).toHaveText('Corrige los campos marcados en rojo.');
  });

  test('kilometraje negativo muestra error', async ({ page }) => {
    await llenarFormulario(page, { kmActual: '-5' });
    await page.click('#btn-png');
    await expect(page.locator('#e-km-actual')).toBeVisible();
    await expect(page.locator('#estado')).toHaveText('Corrige los campos marcados en rojo.');
  });

  test('año fuera de rango muestra error', async ({ page }) => {
    await llenarFormulario(page, { anio: '1900' });
    await page.click('#btn-png');
    await expect(page.locator('#e-anio')).toBeVisible();
    await expect(page.locator('#estado')).toHaveText('Corrige los campos marcados en rojo.');
  });

  test('descarga PNG con nombre correcto y contenido de la tarjeta', async ({ page }) => {
    await llenarFormulario(page);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#btn-png'),
    ]);
    expect(download.suggestedFilename()).toBe('mantencion-ABCD-123-2026-12-18.png');
    const buf = readFileSync((await download.path())!);
    // Firma PNG
    const firma = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(buf.subarray(0, 8).equals(firma)).toBe(true);
    // Dimensiones: plantilla 559px de ancho, alto mínimo 794px, capturada a scale 2
    expect(buf.readUInt32BE(16)).toBe(1118);
    expect(buf.readUInt32BE(20)).toBeGreaterThanOrEqual(1588);
    // Contiene datos de imagen reales (no un lienzo vacío de ~bytes mínimos)
    expect(buf.length).toBeGreaterThan(20000);
  });

  test('descarga PDF con nombre correcto y contenido de la tarjeta', async ({ page }) => {
    await llenarFormulario(page);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#btn-pdf'),
    ]);
    expect(download.suggestedFilename()).toBe('mantencion-ABCD-123-2026-12-18.pdf');
    const buf = readFileSync((await download.path())!);
    // Cabecera PDF
    expect(buf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    const pdf = buf.toString('latin1');
    // Tamaño de página A5 vertical: 148×210 mm ≈ 419.53×595.28 pt
    const m = pdf.match(/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/);
    expect(m).not.toBeNull();
    expect(Math.abs(Number(m![3]) - Number(m![1]) - 419.53)).toBeLessThan(1);
    expect(Math.abs(Number(m![4]) - Number(m![2]) - 595.28)).toBeLessThan(1);
    // La tarjeta va embebida como imagen raster
    expect(pdf).toContain('/Image');
    expect(buf.length).toBeGreaterThan(50000);
  });

  test('ningún dato queda almacenado y el formulario llega vacío (sin persistencia)', async ({ page }) => {
    await llenarFormulario(page);
    // La app no guarda nada: ni localStorage ni sessionStorage
    const almacenado = await page.evaluate(() => ({
      local: localStorage.length,
      session: sessionStorage.length,
    }));
    expect(almacenado).toEqual({ local: 0, session: 0 });
    // Se sale de la página y se vuelve: el formulario llega vacío.
    // (No se usa page.reload(): Firefox restaura el estado nativo de los
    // formularios al recargar, lo cual es comportamiento del navegador,
    // no persistencia de la app.)
    await page.goto('/');
    await page.goto('/mantencion');
    await expect(page.locator('#f-fecha')).toHaveValue('');
    await expect(page.locator('#f-patente')).toHaveValue('');
    await expect(page.locator('#f-marca')).toHaveValue('');
    await expect(page.locator('#f-tipo-aceite')).toHaveValue('');
    await expect(page.locator('#pv-patente')).toHaveText('—');
  });
});