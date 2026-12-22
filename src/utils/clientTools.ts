import QRCode from 'qrcode';
import type { AnimalRecord } from '../data/animals';

export interface MatchQuizPrefs {
  homeType: 'apartment' | 'independent';
  experience: 'first_time' | 'experienced';
  household: 'kids' | 'pets' | 'quiet';
  vibe: 'calm' | 'active';
}

export interface CompressedMediaResult {
  dataUrl: string;
  thumbDataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export function computeMatchScore(animal: AnimalRecord, prefs: MatchQuizPrefs | null): { score: number; label: string } | null {
  if (!prefs) return null;
  let score = 74;

  if (prefs.homeType === 'apartment') {
    if (animal.species === 'cat' || animal.houseTrained || animal.size !== 'large') score += 8;
  } else {
    score += 7;
  }

  if (prefs.experience === 'first_time') {
    if (animal.fosterTrialOk || animal.vaccinated || animal.ageMonths >= 10) score += 8;
    else score -= 4;
  } else {
    score += 6;
  }

  if (prefs.household === 'kids') {
    score += animal.goodWithKids ? 6 : -14;
  } else if (prefs.household === 'pets') {
    score += animal.goodWithPets ? 6 : -12;
  } else {
    score += animal.ageMonths >= 12 ? 6 : 2;
  }

  if (prefs.vibe === 'calm' && animal.ageMonths >= 12) score += 4;
  if (prefs.vibe === 'active' && animal.ageMonths >= 6 && animal.ageMonths <= 48 && animal.species === 'dog') score += 4;

  const bounded = Math.max(62, Math.min(98, score));
  const label =
    bounded >= 90
      ? `${bounded}% match for your home`
      : bounded >= 80
        ? `${bounded}% good fit`
        : `${bounded}% match`;
  return { score: bounded, label };
}

/**
 * Fuzzes exact coordinates by 250 m to 550 m at a random bearing
 * so exact street corners or feeder spots are never exposed publicly.
 */
export function fuzzCoordinates(lat: number, lng: number): { latPublic: number; lngPublic: number } {
  const distanceMeters = 250 + Math.random() * 300;
  const bearingRad = Math.random() * Math.PI * 2;
  const earthRadius = 6371000;
  const dLat = (distanceMeters * Math.cos(bearingRad)) / earthRadius;
  const dLng = (distanceMeters * Math.sin(bearingRad)) / (earthRadius * Math.cos((lat * Math.PI) / 180));
  return {
    latPublic: Number((lat + (dLat * 180) / Math.PI).toFixed(5)),
    lngPublic: Number((lng + (dLng * 180) / Math.PI).toFixed(5)),
  };
}

/**
 * Compresses an uploaded image in-browser on an offscreen canvas:
 * - Automatically strips EXIF/GPS camera metadata
 * - Encodes WebP at max 1600 px (~120-160 KB) + 400 px thumbnail
 */
export async function compressImageClientSide(file: File): Promise<CompressedMediaResult> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 1600;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Image compression failed'))),
      'image/webp',
      0.8,
    );
  });

  const thumbScale = Math.min(1, 400 / Math.max(bitmap.width, bitmap.height));
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = Math.max(1, Math.round(bitmap.width * thumbScale));
  thumbCanvas.height = Math.max(1, Math.round(bitmap.height * thumbScale));
  const thumbCtx = thumbCanvas.getContext('2d');
  thumbCtx?.drawImage(bitmap, 0, 0, thumbCanvas.width, thumbCanvas.height);

  bitmap.close();

  const dataUrl = await blobToDataUrl(blob);
  const thumbDataUrl = thumbCanvas.toDataURL('image/webp', 0.72);
  return { dataUrl, thumbDataUrl, width, height, sizeBytes: blob.size };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Renders a 1080x1920 WhatsApp Status / Instagram Story poster entirely client-side.
 */
export async function generateStoryPosterDataUrl(animal: AnimalRecord, shareUrl: string): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Warm cream background
  ctx.fillStyle = '#FFF8F1';
  ctx.fillRect(0, 0, 1080, 1920);

  // Header strip
  ctx.fillStyle = '#E8590C';
  ctx.fillRect(0, 0, 1080, 18);

  ctx.fillStyle = '#1F2933';
  ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Apna Dost  |  Adopt, never buy', 72, 112);

  // Animal photo with rounded clip
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Could not load image for poster'));
    img.src = animal.image;
  });

  const px = 72;
  const py = 165;
  const pw = 936;
  const ph = 1040;
  const radius = 44;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, radius);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const boxRatio = pw / ph;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);
  ctx.restore();

  // Name & Location
  ctx.fillStyle = '#1F2933';
  ctx.font = '700 76px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(animal.name, 72, 1315);

  ctx.fillStyle = '#5C6672';
  ctx.font = '500 38px Inter, system-ui, sans-serif';
  ctx.fillText(`${animal.ageLabel}  |  ${animal.area}, ${animal.city}`, 72, 1380);

  // Prompt quote
  const leadPrompt = animal.prompts[0];
  if (leadPrompt) {
    ctx.fillStyle = '#F9EFE6';
    ctx.beginPath();
    ctx.roundRect(72, 1430, 936, 170, 28);
    ctx.fill();

    ctx.fillStyle = '#C2410C';
    ctx.font = '700 28px Inter, system-ui, sans-serif';
    ctx.fillText(leadPrompt.question, 108, 1488);

    ctx.fillStyle = '#1F2933';
    ctx.font = '600 32px "Plus Jakarta Sans", system-ui, sans-serif';
    wrapText(ctx, `"${leadPrompt.answer}"`, 108, 1540, 860, 42, 2);
  }

  // QR Code footer
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    margin: 1,
    width: 210,
    color: { dark: '#1F2933', light: '#FFF8F1' },
  });
  const qrImg = new Image();
  await new Promise<void>((resolve) => {
    qrImg.onload = () => resolve();
    qrImg.src = qrDataUrl;
  });
  ctx.drawImage(qrImg, 72, 1650, 200, 200);

  ctx.fillStyle = '#1F2933';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Scan to meet & adopt for free', 305, 1730);
  ctx.fillStyle = '#5C6672';
  ctx.font = '500 28px Inter, system-ui, sans-serif';
  ctx.fillText(`Posted via ${animal.ngoName}`, 305, 1785);
  ctx.fillText('Vaccination & vet care arranged by adopter/poster', 305, 1830);

  return canvas.toDataURL('image/png');
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) {
  const words = text.split(' ');
  let line = '';
  let linesPrinted = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y);
      line = words[i] + ' ';
      y += lineHeight;
      linesPrinted++;
      if (linesPrinted >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (linesPrinted < maxLines) {
    ctx.fillText(line.trim(), x, y);
  }
}

export interface AdoptedConfirmationRecord {
  animalId: string;
  animalSlug: string;
  animalName: string;
  species: 'dog' | 'cat';
  area: string;
  city: string;
  image: string;
  imageAlt: string;
  adopterName: string;
  adopterCity: string;
  signatureText: string;
  experienceNote: string;
  signedAt: string;
}

export const PRE_ADOPTION_CHECKLIST = [
  {
    id: 'zero_fee',
    title: '₹0 Zero-Fee & Zero-Resale Pledge',
    detail:
      'I confirm ₹0 adoption fee was paid (never pay advance UPI or shipping fees). I will never sell, breed, or abandon this animal.',
  },
  {
    id: 'vet_vaccine',
    title: '48-Hour Vet Check & Mandatory Vaccinations',
    detail:
      'I will visit a licensed veterinarian within 48 hours and complete core vaccinations (Anti-Rabies + DHPPiL for dogs, or FVRCP + Anti-Rabies for cats), deworming, and tick/flea treatment.',
  },
  {
    id: 'quarantine',
    title: '7–14 Day Quarantine / Isolation Period',
    detail:
      'I will isolate the newly adopted stray from existing home pets for 7–14 days and monitor appetite, stool, and energy before gradual introductions.',
  },
  {
    id: 'sterilisation',
    title: 'Sterilisation (ABC) Commitment',
    detail:
      'If not already sterilised, I commit to spaying/neutering at a vet-advised age (typically 6–8 months).',
  },
  {
    id: 'safety_net',
    title: 'Home Safety, Balcony Mesh & Bite Protocol',
    detail:
      'I will secure open balconies/windows with pet-safe mesh, use a collar/harness with an ID tag outside, and seek immediate medical PEP care for any accidental bite or scratch.',
  },
] as const;

const ADOPTED_STORAGE_KEY = 'apnadost_adopted_records';

export function loadAdoptedRecords(): AdoptedConfirmationRecord[] {
  try {
    const raw = localStorage.getItem(ADOPTED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAdoptedRecord(record: AdoptedConfirmationRecord): AdoptedConfirmationRecord[] {
  const existing = loadAdoptedRecords().filter((item) => item.animalId !== record.animalId);
  const next = [record, ...existing];
  try {
    localStorage.setItem(ADOPTED_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function buildWhatsAppLink(phone: string, animal: AnimalRecord, pageUrl: string, likedHook?: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '/grievance#ngo-partners';
  const hookLine = likedHook ? ` I especially loved: "${likedHook}".` : '';
  const text = `Hi ${animal.ngoName}, I saw ${animal.name} (${animal.species} in ${animal.area}, ${animal.city}) on Apna Dost and would like to enquire about adoption.${hookLine} Link: ${pageUrl}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
