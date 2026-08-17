import { CanvasElement, ArtboardConfig } from '../types';
import { vectorPathToSvgD, calculateSelectionBounds } from './geometry';

export interface ExportSettings {
  background: 'artboard' | 'dark' | 'light' | 'transparent';
  includeBackground?: boolean;
  exportSource?: 'Art' | 'Sel';
  selectedIds?: string[];
  padding: number;
  scaleFactor: number;
  useArtboardBounds: boolean;
}

/**
 * Builds valid SVG document string from vector elements and Artboard configuration.
 */
export function generateSvgString(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  settings?: Partial<ExportSettings>
): string {
  const exportSource = settings?.exportSource ?? 'Art';
  const selectedIds = settings?.selectedIds ?? [];

  const safeElements = Array.isArray(elements) ? elements : [];
  const safeIds = Array.isArray(selectedIds) ? selectedIds : [];

  let activeElements = safeElements.filter((e) => e && e.isVisible);
  if (exportSource === 'Sel' && safeIds.length > 0) {
    activeElements = activeElements.filter((e) => safeIds.includes(e.id));
  }

  let viewBoxX = artboard.x;
  let viewBoxY = artboard.y;
  let viewBoxW = artboard.width;
  let viewBoxH = artboard.height;

  if (exportSource === 'Sel' && selectedIds.length > 0) {
    const selBounds = calculateSelectionBounds(elements, selectedIds);
    if (selBounds && selBounds.width > 0 && selBounds.height > 0) {
      const pad = settings?.padding ?? 16;
      viewBoxX = Math.floor(selBounds.x - pad);
      viewBoxY = Math.floor(selBounds.y - pad);
      viewBoxW = Math.ceil(selBounds.width + pad * 2);
      viewBoxH = Math.ceil(selBounds.height + pad * 2);
    }
  }

  const includeBg = settings?.includeBackground ?? true;
  const bgType = settings?.background ?? 'artboard';

  let bgRect = '';
  if (includeBg) {
    if (bgType === 'artboard') {
      bgRect = `  <rect x="${viewBoxX}" y="${viewBoxY}" width="${viewBoxW}" height="${viewBoxH}" fill="${artboard.color}" />\n`;
    } else if (bgType === 'dark') {
      bgRect = `  <rect x="${viewBoxX}" y="${viewBoxY}" width="${viewBoxW}" height="${viewBoxH}" fill="#18181b" />\n`;
    } else if (bgType === 'light') {
      bgRect = `  <rect x="${viewBoxX}" y="${viewBoxY}" width="${viewBoxW}" height="${viewBoxH}" fill="#ffffff" />\n`;
    }
  }

  // Generate filter definitions if elements use shadow or blur
  const hasShadows = activeElements.some((e) => e.hasShadow);
  const blurRadii = Array.from(new Set(activeElements.map((e) => e.blurRadius || 0).filter((r) => r > 0)));

  let defsBlock = '';
  if (hasShadows || blurRadii.length > 0) {
    defsBlock = '  <defs>\n';
    if (hasShadows) {
      defsBlock += `    <filter id="svg-drop-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="6" dy="8" stdDeviation="6" flood-color="#000000" flood-opacity="0.25" />
    </filter>\n`;
    }
    blurRadii.forEach((r) => {
      defsBlock += `    <filter id="svg-blur-${r}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="${r / 2}" />
    </filter>\n`;
    });
    defsBlock += '  </defs>\n';
  }

  const elementsSvg = activeElements
    .map((e) => {
      let filterAttr = '';
      if (e.hasShadow) {
        filterAttr = ' filter="url(#svg-drop-shadow)"';
      } else if (e.blurRadius && e.blurRadius > 0) {
        filterAttr = ` filter="url(#svg-blur-${e.blurRadius})"`;
      }

      const blendAttr = e.blendMode && e.blendMode !== 'normal' ? ` style="mix-blend-mode: ${e.blendMode};"` : '';

      if (e.type === 'path') {
        const d = vectorPathToSvgD(e);
        if (!d) return '';
        const fill = e.isClosed && e.fillColor ? e.fillColor : 'none';
        const capAttr = e.strokeCap ? ` stroke-linecap="${e.strokeCap}"` : ' stroke-linecap="round"';
        const joinAttr = e.strokeJoin ? ` stroke-linejoin="${e.strokeJoin}"` : ' stroke-linejoin="round"';
        const dashAttr = e.strokeDashArray ? ` stroke-dasharray="${e.strokeDashArray}"` : '';
        return `  <path id="${e.name || e.id}" d="${d}" fill="${fill}" stroke="${e.color}" stroke-width="${e.strokeWidth}" opacity="${e.opacity}"${capAttr}${joinAttr}${dashAttr}${blendAttr}${filterAttr} />`;
      }

      if (e.type === 'image') {
        const rotDeg = e.rotation ? (e.rotation * 180) / Math.PI : 0;
        const cx = e.rect.x + e.rect.width / 2;
        const cy = e.rect.y + e.rect.height / 2;
        const transformAttr = rotDeg !== 0 ? ` transform="rotate(${rotDeg.toFixed(2)} ${cx.toFixed(2)} ${cy.toFixed(2)})"` : '';
        const href = e.base64Data ? `data:image/png;base64,${e.base64Data}` : e.src;
        return `  <image id="${e.name || e.id}" x="${e.rect.x}" y="${e.rect.y}" width="${e.rect.width}" height="${e.rect.height}" opacity="${e.opacity}" href="${href}"${transformAttr}${blendAttr}${filterAttr} />`;
      }

      if (e.type === 'text') {
        const rotDeg = e.rotation ? (e.rotation * 180) / Math.PI : 0;
        const transformAttr = rotDeg !== 0 ? ` transform="rotate(${rotDeg.toFixed(2)} ${e.position.x} ${e.position.y})"` : '';
        return `  <text id="${e.name || e.id}" x="${e.position.x}" y="${e.position.y}" fill="${e.color}" font-size="${e.fontSize}" font-family="${e.fontFamily || 'sans-serif'}" font-weight="${e.fontWeight || 'normal'}" opacity="${e.opacity}"${transformAttr}${blendAttr}${filterAttr}>${e.text}</text>`;
      }

      return '';
    })
    .filter(Boolean)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBoxX} ${viewBoxY} ${viewBoxW} ${viewBoxH}" width="${viewBoxW}" height="${viewBoxH}">
${defsBlock}${bgRect}  <g id="vector-artboard-layer">
${elementsSvg}
  </g>
</svg>`;
}

/**
 * Downloads string content as a file in browser
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export elements as .svg vector file
 */
export function exportToSvg(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  filename = 'artboard-vector.svg',
  settings?: Partial<ExportSettings>
) {
  const svg = generateSvgString(elements, artboard, settings);
  downloadFile(svg, filename, 'image/svg+xml;charset=utf-8');
}

/**
 * Renders SVG string to an HTMLCanvasElement with specific scale factor
 */
function renderSvgToCanvas(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  settings?: Partial<ExportSettings>
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    try {
      const svgString = generateSvgString(elements, artboard, settings);
      const scaleFactor = settings?.scaleFactor ?? 1.0;

      const exportSource = settings?.exportSource ?? 'Art';
      const selectedIds = settings?.selectedIds ?? [];

      let baseW = artboard.width;
      let baseH = artboard.height;

      if (exportSource === 'Sel' && selectedIds.length > 0) {
        const selBounds = calculateSelectionBounds(elements, selectedIds);
        if (selBounds && selBounds.width > 0 && selBounds.height > 0) {
          const pad = settings?.padding ?? 16;
          baseW = Math.ceil(selBounds.width + pad * 2);
          baseH = Math.ceil(selBounds.height + pad * 2);
        }
      }

      const targetW = Math.max(1, Math.round(baseW * scaleFactor));
      const targetH = Math.max(1, Math.round(baseH * scaleFactor));

      const img = new Image();
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Failed to get 2D canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        URL.revokeObjectURL(url);
        resolve({ canvas, width: targetW, height: targetH });
      };

      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };

      img.src = url;
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Converts elements into PNG Blob
 */
export async function generatePngBlob(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  settings?: Partial<ExportSettings>
): Promise<Blob> {
  const { canvas } = await renderSvgToCanvas(elements, artboard, settings);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('PNG blob creation failed'));
      }
    }, 'image/png');
  });
}

/**
 * Converts elements into JPG Blob
 */
export async function generateJpgBlob(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  settings?: Partial<ExportSettings>
): Promise<Blob> {
  // Ensure white background if background is disabled or transparent
  const patchedSettings = {
    ...settings,
    includeBackground: settings?.includeBackground !== false,
  };
  const { canvas, width, height } = await renderSvgToCanvas(elements, artboard, patchedSettings);

  const flatCanvas = document.createElement('canvas');
  flatCanvas.width = width;
  flatCanvas.height = height;
  const flatCtx = flatCanvas.getContext('2d');
  if (flatCtx) {
    flatCtx.fillStyle = patchedSettings.includeBackground ? artboard.color : '#ffffff';
    flatCtx.fillRect(0, 0, width, height);
    flatCtx.drawImage(canvas, 0, 0);
  }

  return new Promise((resolve, reject) => {
    flatCanvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('JPG blob creation failed'));
        }
      },
      'image/jpeg',
      0.95
    );
  });
}

/**
 * Generates a valid standard PDF document blob
 */
export async function generatePdfBlob(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  settings?: Partial<ExportSettings>
): Promise<Blob> {
  const jpgBlob = await generateJpgBlob(elements, artboard, settings);
  const buffer = await jpgBlob.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  const exportSource = settings?.exportSource ?? 'Art';
  const selectedIds = settings?.selectedIds ?? [];

  let baseW = artboard.width;
  let baseH = artboard.height;

  if (exportSource === 'Sel' && selectedIds.length > 0) {
    const selBounds = calculateSelectionBounds(elements, selectedIds);
    if (selBounds && selBounds.width > 0 && selBounds.height > 0) {
      const pad = settings?.padding ?? 16;
      baseW = Math.ceil(selBounds.width + pad * 2);
      baseH = Math.ceil(selBounds.height + pad * 2);
    }
  }

  // Convert pixels to 72 DPI PDF points
  const ptWidth = Math.round((baseW * 72) / 96);
  const ptHeight = Math.round((baseH * 72) / 96);

  // Minimal valid PDF 1.4 specification embedding JPEG stream
  const header = `%PDF-1.4\n`;
  const obj1 = `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`;
  const obj2 = `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`;
  const obj3 = `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptWidth} ${ptHeight}] /Resources << /XObject << /Im1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`;
  const obj4Header = `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${baseW} /Height ${baseH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`;
  const obj4Footer = `\nendstream\nendobj\n`;
  const contentStream = `q\n${ptWidth} 0 0 ${ptHeight} 0 0 cm\n/Im1 Do\nQ\n`;
  const obj5 = `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`;

  const enc = new TextEncoder();
  const hBytes = enc.encode(header);
  const o1Bytes = enc.encode(obj1);
  const o2Bytes = enc.encode(obj2);
  const o3Bytes = enc.encode(obj3);
  const o4hBytes = enc.encode(obj4Header);
  const o4fBytes = enc.encode(obj4Footer);
  const o5Bytes = enc.encode(obj5);

  const off1 = hBytes.length;
  const off2 = off1 + o1Bytes.length;
  const off3 = off2 + o2Bytes.length;
  const off4 = off3 + o3Bytes.length;
  const off5 = off4 + o4hBytes.length + bytes.length + o4fBytes.length;
  const xrefOffset = off5 + o5Bytes.length;

  const xref = `xref\n0 6\n0000000000 65535 f \n${String(off1).padStart(10, '0')} 00000 n \n${String(off2).padStart(10, '0')} 00000 n \n${String(off3).padStart(10, '0')} 00000 n \n${String(off4).padStart(10, '0')} 00000 n \n${String(off5).padStart(10, '0')} 00000 n \ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const xrefBytes = enc.encode(xref);

  const finalBlob = new Blob(
    [hBytes, o1Bytes, o2Bytes, o3Bytes, o4hBytes, bytes, o4fBytes, o5Bytes, xrefBytes],
    { type: 'application/pdf' }
  );

  return finalBlob;
}

/**
 * Export paths as .png raster image
 */
export async function exportToPng(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  filename = 'artboard-render.png',
  settings?: Partial<ExportSettings>
): Promise<void> {
  const blob = await generatePngBlob(elements, artboard, settings);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export paths as .jpg raster image
 */
export async function exportToJpg(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  filename = 'artboard-render.jpg',
  settings?: Partial<ExportSettings>
): Promise<void> {
  const blob = await generateJpgBlob(elements, artboard, settings);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export paths as .pdf document
 */
export async function exportToPdf(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  filename = 'artboard-export.pdf',
  settings?: Partial<ExportSettings>
): Promise<void> {
  const blob = await generatePdfBlob(elements, artboard, settings);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Saves vector project as reusable JSON
 */
export function exportToJson(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  filename = 'vector-artboard-project.json'
) {
  const payload = JSON.stringify(
    {
      format: 'VectorStudioArtboard',
      version: '3.0',
      createdAt: new Date().toISOString(),
      artboard,
      elements,
    },
    null,
    2
  );
  downloadFile(payload, filename, 'application/json');
}

/**
 * Checks if Web Share API is supported in current browser
 */
export function canNativeShare(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.share;
}

/**
 * Shares vector artwork using Web Share API
 */
export async function shareVectorArtwork(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  format: 'png' | 'svg' | 'jpg' | 'pdf' = 'png',
  settings?: Partial<ExportSettings>
): Promise<{ success: boolean; method: 'native-share' | 'clipboard' | 'download' }> {
  try {
    if (format === 'png') {
      const blob = await generatePngBlob(elements, artboard, settings);
      const file = new File([blob], `artboard-${Date.now()}.png`, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Kreate Vector Studio',
          text: 'Vector artwork exported from Kreate Vector Studio!',
          files: [file],
        });
        return { success: true, method: 'native-share' };
      }
    } else if (format === 'jpg') {
      const blob = await generateJpgBlob(elements, artboard, settings);
      const file = new File([blob], `artboard-${Date.now()}.jpg`, { type: 'image/jpeg' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Kreate Vector Studio',
          text: 'Vector artwork exported from Kreate Vector Studio!',
          files: [file],
        });
        return { success: true, method: 'native-share' };
      }
    } else if (format === 'pdf') {
      const blob = await generatePdfBlob(elements, artboard, settings);
      const file = new File([blob], `artboard-${Date.now()}.pdf`, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Kreate Vector Studio (PDF)',
          text: 'PDF Document exported from Kreate Vector Studio!',
          files: [file],
        });
        return { success: true, method: 'native-share' };
      }
    } else {
      const svgString = generateSvgString(elements, artboard, settings);
      const file = new File([svgString], `artboard-${Date.now()}.svg`, { type: 'image/svg+xml' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Kreate Vector Studio (SVG)',
          text: 'Scalable vector artwork created with Kreate Vector Studio!',
          files: [file],
        });
        return { success: true, method: 'native-share' };
      }
    }

    if (navigator.share) {
      await navigator.share({
        title: 'Kreate Vector Studio',
        text: 'Created with Kreate Vector Studio',
        url: window.location.href,
      });
      return { success: true, method: 'native-share' };
    }
  } catch (err: any) {
    if (err.name === 'AbortError') {
      return { success: false, method: 'native-share' };
    }
  }

  return { success: false, method: 'download' };
}

/**
 * Copies SVG text markup to clipboard
 */
export async function copySvgToClipboard(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  settings?: Partial<ExportSettings>
): Promise<boolean> {
  try {
    const svg = generateSvgString(elements, artboard, settings);
    await navigator.clipboard.writeText(svg);
    return true;
  } catch {
    return false;
  }
}

/**
 * Copies PNG image blob to system clipboard
 */
export async function copyPngToClipboard(
  elements: CanvasElement[],
  artboard: ArtboardConfig,
  settings?: Partial<ExportSettings>
): Promise<boolean> {
  try {
    const blob = await generatePngBlob(elements, artboard, settings);
    const item = new ClipboardItem({ 'image/png': blob });
    await navigator.clipboard.write([item]);
    return true;
  } catch {
    return false;
  }
}

