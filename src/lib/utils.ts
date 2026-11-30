import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { CsvPreviewSummary } from '../types/analytics';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPEN(cents: number): string {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatCompactPEN(cents: number): string {
  const soles = cents / 100;
  if (Math.abs(soles) >= 1_000_000) {
    return `S/ ${(soles / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(soles) >= 1_000) {
    return `S/ ${(soles / 1_000).toFixed(1)}k`;
  }
  return `S/ ${soles.toFixed(0)}`;
}

export function formatNumber(val: number, decimals = 2): string {
  return new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function formatPct(val: number, signed = false): string {
  const prefix = signed && val > 0 ? '+' : '';
  return `${prefix}${val.toFixed(1)}%`;
}

const REQUIRED_CSV_COLUMNS = ['month', 'product', 'region', 'revenue', 'cost'] as const;

export function inspectCsvText(fileName: string, sizeBytes: number, csvText: string): CsvPreviewSummary {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      fileName,
      sizeBytes,
      valid: false,
      rowCount: 0,
      detectedColumns: lines[0] ? lines[0].split(',').map((h) => h.trim()) : [],
      missingColumns: [...REQUIRED_CSV_COLUMNS],
      error: 'El archivo debe incluir una cabecera y al menos 1 fila de datos.',
    };
  }

  if (lines.length > 10001) {
    return {
      fileName,
      sizeBytes,
      valid: false,
      rowCount: lines.length - 1,
      detectedColumns: lines[0].split(',').map((h) => h.trim()),
      missingColumns: [],
      error: 'El archivo supera el máximo permitido de 10,000 registros en memoria.',
    };
  }

  const rawHeaders = lines[0].split(',').map((h) => h.trim());
  const lowerHeaders = rawHeaders.map((h) => h.toLowerCase());
  const missingColumns = REQUIRED_CSV_COLUMNS.filter((col) => !lowerHeaders.includes(col));

  if (missingColumns.length > 0) {
    return {
      fileName,
      sizeBytes,
      valid: false,
      rowCount: lines.length - 1,
      detectedColumns: rawHeaders,
      missingColumns,
      error: `Faltan columnas requeridas: ${missingColumns.join(', ')}.`,
    };
  }

  const idx = {
    month: lowerHeaders.indexOf('month'),
    product: lowerHeaders.indexOf('product'),
    region: lowerHeaders.indexOf('region'),
    revenue: lowerHeaders.indexOf('revenue'),
    cost: lowerHeaders.indexOf('cost'),
  };

  const months = new Set<string>();
  const products = new Set<string>();
  const regions = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim());
    const m = cols[idx.month] || '';
    const p = cols[idx.product] || '';
    const r = cols[idx.region] || '';
    const rev = cols[idx.revenue] || '';
    const cost = cols[idx.cost] || '';

    if (!/^2026-(0[1-9]|1[0-2])$/.test(m)) {
      return {
        fileName,
        sizeBytes,
        valid: false,
        rowCount: lines.length - 1,
        detectedColumns: rawHeaders,
        missingColumns: [],
        error: `Fila ${i + 1}: mes inválido "${m}" (formato esperado: 2026-01 a 2026-12).`,
      };
    }
    if (!p || p.length > 80 || !r || r.length > 80) {
      return {
        fileName,
        sizeBytes,
        valid: false,
        rowCount: lines.length - 1,
        detectedColumns: rawHeaders,
        missingColumns: [],
        error: `Fila ${i + 1}: producto o región vacíos o mayores a 80 caracteres.`,
      };
    }
    if (!/^[0-9]{1,10}$/.test(rev) || !/^[0-9]{1,10}$/.test(cost)) {
      return {
        fileName,
        sizeBytes,
        valid: false,
        rowCount: lines.length - 1,
        detectedColumns: rawHeaders,
        missingColumns: [],
        error: `Fila ${i + 1}: revenue y cost deben ser enteros positivos en centavos.`,
      };
    }
    months.add(m);
    products.add(p);
    regions.add(r);
  }

  const sortedMonths = [...months].sort();
  return {
    fileName,
    sizeBytes,
    valid: true,
    rowCount: lines.length - 1,
    detectedColumns: rawHeaders,
    missingColumns: [],
    periodSpan:
      sortedMonths.length > 1
        ? `${sortedMonths[0]} → ${sortedMonths[sortedMonths.length - 1]}`
        : sortedMonths[0],
    distinctProducts: products.size,
    distinctRegions: regions.size,
  };
}
