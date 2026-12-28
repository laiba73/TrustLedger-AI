import { Capacitor } from '@capacitor/core';

export function isNative(): boolean {
  return Capacitor.isNativePlatform();
}

export function openExternal(url: string): void {
  if (isNative()) {
    window.open(url, '_blank');
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
