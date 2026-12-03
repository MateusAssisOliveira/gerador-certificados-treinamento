import { PDFDocument, rgb, StandardFonts, PDFPage, PDFFont } from 'pdf-lib';
import { CertificateTemplate, CertificateBackground, CanvasElement } from '@/types/certificate';

// 1 mm = 2.834645669 pt
const MM_TO_PT = 72 / 25.4;

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return rgb(r, g, b);
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.substring(0, 2), 16) / 255;
    const g = parseInt(clean.substring(2, 4), 16) / 255;
    const b = parseInt(clean.substring(4, 6), 16) / 255;
    return rgb(r, g, b);
  }
  return rgb(0, 0, 0);
}

/**
 * Sanitiza caracteres unicode fora da tabela WinAnsi (CP1252) suportada pelas StandardFonts do pdf-lib.
 * Converte aspas inteligentes, travessões, marcadores e setas para equivalentes seguros,
 * evitando que o pdf-lib lance erro fatal em tempo de geração.
 */
export function sanitizeWinAnsiText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/[\u2192]/g, '->')
    .replace(/[\u2190]/g, '<-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x00-\xFF]/g, (char) => {
      const normalized = char.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return /^[\x00-\xFF]$/.test(normalized) ? normalized : '';
    });
}

function substituteVariables(text: string, data: Record<string, string>): string {
  let result = text;
  for (const [key, val] of Object.entries(data)) {
    const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'gi');
    result = result.replace(regex, val || '');
  }
  return sanitizeWinAnsiText(result);
}

export async function generateCertificatePdfBytes(
  template: CertificateTemplate,
  participantData: Record<string, string> = {}
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  const isLandscape = template.orientation === 'landscape';
  const widthPt = isLandscape ? 841.89 : 595.28;
  const heightPt = isLandscape ? 595.28 : 841.89;

  // Carrega fontes universais do PDF com mapeamento coerente
  const fonts = {
    helvetica: await pdfDoc.embedFont(StandardFonts.Helvetica),
    helveticaBold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
    timesRoman: await pdfDoc.embedFont(StandardFonts.TimesRoman),
    timesBold: await pdfDoc.embedFont(StandardFonts.TimesRomanBold),
  };

  // Página 1: Frente
  const frontPage = pdfDoc.addPage([widthPt, heightPt]);
  await renderCertificatePage(
    pdfDoc,
    frontPage,
    widthPt,
    heightPt,
    template.background,
    template.elements,
    participantData,
    fonts
  );

  // Página 2: Verso (quando ativado)
  if (template.hasBackPage && template.backElements && template.backElements.length > 0) {
    const backPage = pdfDoc.addPage([widthPt, heightPt]);
    await renderCertificatePage(
      pdfDoc,
      backPage,
      widthPt,
      heightPt,
      template.backBackground || { type: 'color', color: '#FFFFFF' },
      template.backElements,
      participantData,
      fonts
    );
  }

  return await pdfDoc.save();
}

async function renderCertificatePage(
  pdfDoc: PDFDocument,
  page: PDFPage,
  widthPt: number,
  heightPt: number,
  background: CertificateBackground,
  elements: CanvasElement[],
  participantData: Record<string, string>,
  fonts: {
    helvetica: PDFFont;
    helveticaBold: PDFFont;
    timesRoman: PDFFont;
    timesBold: PDFFont;
  }
): Promise<void> {
  const {
    helvetica: fontHelvetica,
    helveticaBold: fontHelveticaBold,
    timesRoman: fontTimesRoman,
    timesBold: fontTimesBold,
  } = fonts;

  // 1. Fundo do Certificado
  if (background.color && background.type !== 'image') {
    page.drawRectangle({
      x: 0,
      y: 0,
      width: widthPt,
      height: heightPt,
      color: hexToRgb(background.color),
    });
  }

  // Fundo de imagem / overlay
  if (background.imageUrl) {
    try {
      const dataUrl = background.imageUrl;
      const base64Data = dataUrl.split(',')[1];
      if (base64Data) {
        const imageBytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));
        const isPng = dataUrl.startsWith('data:image/png');
        const embeddedImg = isPng ? await pdfDoc.embedPng(imageBytes) : await pdfDoc.embedJpg(imageBytes);
        page.drawImage(embeddedImg, {
          x: 0,
          y: 0,
          width: widthPt,
          height: heightPt,
          opacity: background.opacity || 1.0,
        });
      }
    } catch (e) {
      console.warn('Aviso: Não foi possível carregar a imagem de fundo no PDF:', e);
    }
  }

  // Ordena elementos pelo zIndex
  const sortedElements = [...elements].sort((a, b) => a.zIndex - b.zIndex);

  for (const el of sortedElements) {
    if (el.hidden) continue;

    const xPt = el.xMm * MM_TO_PT;
    const widthElPt = el.widthMm * MM_TO_PT;
    const heightElPt = el.heightMm * MM_TO_PT;
    const yPt = heightPt - (el.yMm * MM_TO_PT + heightElPt);

    if (el.type === 'frame' || el.type === 'line') {
      const bColor = el.border?.borderColor ? hexToRgb(el.border.borderColor) : rgb(0.1, 0.2, 0.18);
      const bWidth = el.border?.borderWidth || 1;

      if (el.type === 'line') {
        page.drawLine({
          start: { x: xPt, y: yPt + heightElPt / 2 },
          end: { x: xPt + widthElPt, y: yPt + heightElPt / 2 },
          thickness: bWidth,
          color: bColor,
        });
      } else if (el.frameType === 'classic-double') {
        page.drawRectangle({
          x: xPt,
          y: yPt,
          width: widthElPt,
          height: heightElPt,
          borderColor: bColor,
          borderWidth: 1,
        });
        const gap = 5;
        if (widthElPt > gap * 2 && heightElPt > gap * 2) {
          page.drawRectangle({
            x: xPt + gap,
            y: yPt + gap,
            width: widthElPt - gap * 2,
            height: heightElPt - gap * 2,
            borderColor: bColor,
            borderWidth: bWidth,
          });
        }
      } else {
        page.drawRectangle({
          x: xPt,
          y: yPt,
          width: widthElPt,
          height: heightElPt,
          borderColor: bColor,
          borderWidth: bWidth,
          color: el.border?.borderWidth === 0 ? bColor : undefined,
        });
      }
    } else if (el.type === 'text' || el.type === 'variable') {
      const rawText = el.content || (el.variableTag ? `{{${el.variableTag}}}` : '');
      const replacedText = substituteVariables(rawText, participantData);

      let fontSize = el.style?.fontSize || 12;
      const isBold = el.style?.fontWeight === '700' || el.style?.fontWeight === '800';
      const isSerif =
        el.style?.fontFamily === 'Cinzel' ||
        el.style?.fontFamily === 'Playfair Display' ||
        el.style?.fontFamily === 'serif';

      const selectedFont: PDFFont = isSerif
        ? isBold
          ? fontTimesBold
          : fontTimesRoman
        : isBold
          ? fontHelveticaBold
          : fontHelvetica;

      const textColor = el.style?.color ? hexToRgb(el.style.color) : rgb(0.08, 0.14, 0.12);

      // Auto-shrink para textos longos
      if (el.style?.shrinkToFit && replacedText.length > 0) {
        let measuredWidth = selectedFont.widthOfTextAtSize(replacedText, fontSize);
        while (measuredWidth > widthElPt && fontSize > 7) {
          fontSize -= 0.5;
          measuredWidth = selectedFont.widthOfTextAtSize(replacedText, fontSize);
        }
      }

      const lines = wrapTextLines(replacedText, widthElPt, selectedFont, fontSize);
      const lineHeightPt = fontSize * (el.style?.lineHeight || 1.3);
      const totalBlockHeight = lines.length * lineHeightPt;
      const startY = yPt + (heightElPt + totalBlockHeight) / 2 - fontSize;

      lines.forEach((line, idx) => {
        const textWidth = selectedFont.widthOfTextAtSize(line, fontSize);
        let textX = xPt;

        if (el.style?.textAlign === 'center') {
          textX = xPt + (widthElPt - textWidth) / 2;
        } else if (el.style?.textAlign === 'right') {
          textX = xPt + widthElPt - textWidth;
        }

        const lineY = startY - idx * lineHeightPt;

        page.drawText(line, {
          x: textX,
          y: lineY,
          size: fontSize,
          font: selectedFont,
          color: textColor,
        });
      });
    } else if (el.type === 'qrcode') {
      const codeValue = participantData.codigo_autenticidade || 'CF-VALIDACAO-AUTENTICA';
      drawHighDensityQrCode(page, xPt, yPt, widthElPt, heightElPt, codeValue);
    } else if (el.type === 'image' && el.imageUrl) {
      try {
        const dataUrl = el.imageUrl;
        const base64Data = dataUrl.split(',')[1];
        if (base64Data) {
          const imageBytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));
          const isPng = dataUrl.startsWith('data:image/png');
          const embeddedImg = isPng ? await pdfDoc.embedPng(imageBytes) : await pdfDoc.embedJpg(imageBytes);

          // Preserva a proporção original da logo (object-contain centralizado na caixa)
          const imgRatio = embeddedImg.width / embeddedImg.height;
          const boxRatio = widthElPt / heightElPt;
          let drawW = widthElPt;
          let drawH = heightElPt;
          if (imgRatio > boxRatio) {
            drawH = widthElPt / imgRatio;
          } else {
            drawW = heightElPt * imgRatio;
          }
          const offsetX = xPt + (widthElPt - drawW) / 2;
          const offsetY = yPt + (heightElPt - drawH) / 2;

          page.drawImage(embeddedImg, {
            x: offsetX,
            y: offsetY,
            width: drawW,
            height: drawH,
          });
        }
      } catch (err) {
        console.warn('Aviso: Erro ao embutir imagem vetorial no PDF:', err);
      }
    }
  }
}

function wrapTextLines(text: string, maxWidthPt: number, font: PDFFont, fontSize: number): string[] {
  const result: string[] = [];
  const rawParagraphs = text.split('\n');

  for (const para of rawParagraphs) {
    if (!para.trim()) {
      result.push('');
      continue;
    }

    const words = para.split(' ');
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      const candidateWidth = font.widthOfTextAtSize(candidate, fontSize);

      if (candidateWidth <= maxWidthPt || !currentLine) {
        currentLine = candidate;
      } else {
        result.push(currentLine);
        currentLine = word;
      }
    }

    if (currentLine) {
      result.push(currentLine);
    }
  }

  return result;
}

/**
 * Desenha uma matriz vetorial realista de QR Code com marcadores de posição e dados pseudo-determinísticos
 */
function drawHighDensityQrCode(
  page: PDFPage,
  x: number,
  y: number,
  w: number,
  h: number,
  code: string
) {
  // Fundo branco e borda
  page.drawRectangle({
    x,
    y,
    width: w,
    height: h,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.2, 0.25, 0.22),
    borderWidth: 0.5,
  });

  const matrixSize = 21; // Padrão QR Code Versão 1 (21x21 módulos)
  const margin = Math.min(w, h) * 0.08;
  const innerW = w - margin * 2;
  const innerH = h - margin * 2;
  const moduleW = innerW / matrixSize;
  const moduleH = innerH / matrixSize;

  // Marcadores de canto padrão QR (7x7 módulos cada)
  const drawFinderPattern = (startX: number, startY: number) => {
    // Quadrado externo 7x7
    page.drawRectangle({
      x: x + margin + startX * moduleW,
      y: y + margin + startY * moduleH,
      width: moduleW * 7,
      height: moduleH * 7,
      color: rgb(0.08, 0.12, 0.1),
    });
    // Branco interno 5x5
    page.drawRectangle({
      x: x + margin + (startX + 1) * moduleW,
      y: y + margin + (startY + 1) * moduleH,
      width: moduleW * 5,
      height: moduleH * 5,
      color: rgb(1, 1, 1),
    });
    // Miolo preto 3x3
    page.drawRectangle({
      x: x + margin + (startX + 2) * moduleW,
      y: y + margin + (startY + 2) * moduleH,
      width: moduleW * 3,
      height: moduleH * 3,
      color: rgb(0.08, 0.12, 0.1),
    });
  };

  // Canto superior esquerdo
  drawFinderPattern(0, matrixSize - 7);
  // Canto superior direito
  drawFinderPattern(matrixSize - 7, matrixSize - 7);
  // Canto inferior esquerdo
  drawFinderPattern(0, 0);

  // Módulos de dados gerados a partir do hash do código
  let hashVal = 0;
  for (let i = 0; i < code.length; i++) {
    hashVal = (hashVal * 31 + code.charCodeAt(i)) >>> 0;
  }

  for (let row = 0; row < matrixSize; row++) {
    for (let col = 0; col < matrixSize; col++) {
      // Ignora áreas dos 3 marcadores de canto
      const inTopLeft = row >= matrixSize - 7 && col < 7;
      const inTopRight = row >= matrixSize - 7 && col >= matrixSize - 7;
      const inBottomLeft = row < 7 && col < 7;

      if (!inTopLeft && !inTopRight && !inBottomLeft) {
        const isSet = ((hashVal ^ (row * 37 + col * 17)) & 1) === 1;
        if (isSet) {
          page.drawRectangle({
            x: x + margin + col * moduleW,
            y: y + margin + row * moduleH,
            width: moduleW * 0.95,
            height: moduleH * 0.95,
            color: rgb(0.08, 0.12, 0.1),
          });
        }
      }
    }
  }
}

export function downloadPdfBlob(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
