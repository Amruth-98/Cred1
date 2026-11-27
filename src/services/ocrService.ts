import { createWorker } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { extractCertificateFields, type ParsedOcrFields } from './ocrParser';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export interface OcrExtractionOutcome {
  rawText: string;
  fields: ParsedOcrFields;
  method: 'tesseract-image' | 'pdf-text' | 'pdf-tesseract' | 'fallback';
  previewDataUrl?: string;
}

async function runTesseractOnSource(
  source: string | HTMLCanvasElement | File,
  onProgress?: (progress: number, statusText: string) => void
): Promise<string> {
  const worker = await createWorker('eng', 1, {
    logger: (m) => {
      if (onProgress && typeof m.progress === 'number') {
        onProgress(Math.round(m.progress * 100), m.status || 'Recognizing text...');
      }
    },
  });
  try {
    const {
      data: { text },
    } = await worker.recognize(source);
    return text;
  } finally {
    await worker.terminate();
  }
}

async function extractFromPdf(
  file: File,
  onProgress?: (progress: number, statusText: string) => void
): Promise<OcrExtractionOutcome> {
  onProgress?.(10, 'Loading PDF document...');
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const page = await pdf.getPage(1);

  const textContent = await page.getTextContent();
  const nativeText = textContent.items
    .map((item) => ('str' in item ? item.str : ''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  const viewport = page.getViewport({ scale: 1.8 });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  }
  const previewDataUrl = canvas.toDataURL('image/png');

  if (nativeText.length >= 24) {
    const lineBuckets = new Map<number, string[]>();
    for (const item of textContent.items) {
      if ('str' in item && item.str.trim()) {
        const y = Math.round(item.transform[5] / 4) * 4;
        const bucket = lineBuckets.get(y) || [];
        bucket.push(item.str);
        lineBuckets.set(y, bucket);
      }
    }
    const structuredText = Array.from(lineBuckets.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([, parts]) => parts.join(' ').trim())
      .join('\n');

    onProgress?.(100, 'PDF text extracted');
    return {
      rawText: structuredText || nativeText,
      fields: extractCertificateFields(structuredText || nativeText),
      method: 'pdf-text',
      previewDataUrl,
    };
  }

  onProgress?.(25, 'Scanning rendered PDF page via Tesseract OCR...');
  const ocrText = await runTesseractOnSource(canvas, onProgress);
  return {
    rawText: ocrText,
    fields: extractCertificateFields(ocrText),
    method: 'pdf-tesseract',
    previewDataUrl,
  };
}

export async function processCertificateDocument(
  file: File,
  onProgress?: (progress: number, statusText: string) => void
): Promise<OcrExtractionOutcome> {
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  if (isPdf) {
    return extractFromPdf(file, onProgress);
  }

  const previewDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read uploaded image.'));
    reader.readAsDataURL(file);
  });

  onProgress?.(15, 'Initializing Tesseract OCR engine...');
  const rawText = await runTesseractOnSource(file, onProgress);
  onProgress?.(100, 'Text extraction complete');

  return {
    rawText,
    fields: extractCertificateFields(rawText),
    method: 'tesseract-image',
    previewDataUrl,
  };
}

/**
 * Generates a realistic synthetic PNG certificate file in-browser for Veltech
 * University demonstration testing without fabricated official seals or signatures.
 */
export async function generateDemoCertificateImageFile(
  variant: 'verified' | 'further'
): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 1160;
  canvas.height = 820;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 5;
  ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

  ctx.strokeStyle = '#D4A84B';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, canvas.width - 92, canvas.height - 92);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('VELTECH UNIVERSITY (DEMONSTRATION RECORD)', canvas.width / 2, 118);

  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText(
    'DEMO CERTIFICATE RECORD - NOT AN OFFICIAL UNIVERSITY DOCUMENT',
    canvas.width / 2,
    158
  );

  const details =
    variant === 'verified'
      ? [
          'Institution Name: Veltech University',
          'Student Name: Amruthreddy',
          'Student ID: VTU-2025-1001',
          'Course: B.Tech Computer Science and Engineering',
          'Graduation Year: 2025',
          'Certificate Number: VTU27631',
        ]
      : [
          'Institution Name: Veltech University',
          'Student Name: Gouse',
          'Student ID: VTU-2025-1002',
          'Course: B.Tech Information Technology',
          'Graduation Year: 2025',
          'Certificate Number: VTU27632',
        ];

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '26px Arial, sans-serif';

  let y = 245;
  for (const line of details) {
    ctx.fillText(line, 110, y);
    y += 74;
  }

  ctx.fillStyle = '#64748B';
  ctx.font = '18px Arial, sans-serif';
  ctx.fillText(
    'CredSure Trust Vault — Fictitious Demonstration OCR Sample',
    110,
    720
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to generate sample image.'))),
      'image/png'
    );
  });

  const filename =
    variant === 'verified'
      ? 'veltech-demo-amruthreddy-vtu27631.png'
      : 'veltech-demo-gouse-vtu27632.png';

  return new File([blob], filename, { type: 'image/png' });
}
