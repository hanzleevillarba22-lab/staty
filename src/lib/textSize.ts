// Lets users make all text bigger (helpful for elderly users). Saved on this device.
export type TextSize = 'normal' | 'large' | 'xlarge';

const KEY = 'statlytics_text_size';
const SCALE: Record<TextSize, string> = { normal: '100%', large: '112.5%', xlarge: '125%' };

export function getTextSize(): TextSize {
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === 'large' || v === 'xlarge') return v;
  } catch {
    // storage may be unavailable
  }
  return 'normal';
}

export function setTextSize(size: TextSize): void {
  try {
    window.localStorage.setItem(KEY, size);
  } catch {
    // ignore
  }
  document.documentElement.style.fontSize = SCALE[size];
}

export function applyStoredTextSize(): void {
  if (typeof window === 'undefined') return;
  document.documentElement.style.fontSize = SCALE[getTextSize()];
}

applyStoredTextSize();
