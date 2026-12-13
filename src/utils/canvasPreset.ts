import type { MediaAttachment } from '../types/emergency';

const MAX_DIMENSION_PX = 1024;
const JPEG_QUALITY = 0.82;

function dataUrlToBase64AndBytes(dataUrl: string): { base64: string; sizeBytes: number } {
  const parts = dataUrl.split(',');
  const base64 = parts[1] ?? '';
  const sizeBytes = Math.floor((base64.length * 3) / 4);
  return { base64, sizeBytes };
}

export async function compressImageToJpeg(file: File): Promise<MediaAttachment> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to decode image for optimization.'));
      image.src = objectUrl;
    });

    const scale = Math.min(
      1,
      MAX_DIMENSION_PX / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to initialize canvas 2D context.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    const { base64, sizeBytes } = dataUrlToBase64AndBytes(dataUrl);

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'incident-image';
    return {
      fileName: `${baseName}.jpg`,
      mimeType: 'image/jpeg',
      sizeBytes,
      base64Data: base64,
      previewUrl: dataUrl,
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function generateFloodSchoolPresetImage(): MediaAttachment {
  const width = 800;
  const height = 520;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to create preset canvas image.');
  }

  // Overcast monsoon sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 260);
  skyGrad.addColorStop(0, '#475569');
  skyGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, 260);

  // Distant school building & boundary wall
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(70, 125, 310, 145);
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(64, 112, 322, 18);

  // School windows
  ctx.fillStyle = '#334155';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(96 + i * 68, 152, 40, 38);
  }

  // School signboard
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(140, 206, 175, 28);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('PUBLIC SCHOOL GATE 2', 152, 224);

  // Adjacent trees / electrical pole hazard
  ctx.fillStyle = '#3f6212';
  ctx.beginPath();
  ctx.arc(545, 155, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.fillRect(685, 80, 10, 200);
  ctx.fillRect(660, 95, 60, 6);

  // Rising muddy floodwater across street
  const waterGrad = ctx.createLinearGradient(0, 255, 0, height);
  waterGrad.addColorStop(0, '#78716c');
  waterGrad.addColorStop(0.45, '#57534e');
  waterGrad.addColorStop(1, '#334155');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 255, width, height - 255);

  // Water ripple lines & submerged road markings
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.38)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 12; row += 1) {
    const y = 278 + row * 20;
    ctx.beginPath();
    ctx.moveTo(20 + (row % 3) * 35, y);
    ctx.bezierCurveTo(220, y - 5, 460, y + 6, width - 35, y - 2);
    ctx.stroke();
  }

  // Partially submerged yellow school van & barricade
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(435, 238, 145, 56);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(450, 246, 46, 22);
  ctx.fillRect(506, 246, 46, 22);

  // Waterline covering lower wheels & gate
  ctx.fillStyle = 'rgba(71, 85, 105, 0.65)';
  ctx.fillRect(425, 282, 165, 22);

  // Warning road cone top visible above water
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(195, 360);
  ctx.lineTo(209, 326);
  ctx.lineTo(223, 360);
  ctx.closePath();
  ctx.fill();

  // Subtle timestamp / watermark on scene photo
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(16, height - 42, 328, 26);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '12px monospace';
  ctx.fillText('STREET FLOOD SCENE · WATER LEVEL ~2.5 FT', 26, height - 25);

  const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  const { base64, sizeBytes } = dataUrlToBase64AndBytes(dataUrl);

  return {
    fileName: 'flooded-school-road-preset.jpg',
    mimeType: 'image/jpeg',
    sizeBytes,
    base64Data: base64,
    previewUrl: dataUrl,
    width,
    height,
  };
}

export async function fileToBase64(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.split(',')[1] ?? '';
      if (!base64) {
        reject(new Error('Unable to read file bytes.'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('File reading failed.'));
    reader.readAsDataURL(file);
  });
}
