// Haptic feedback usando Web Vibration API

type HapticPattern = "light" | "medium" | "heavy" | "success" | "warning" | "error" | "selection";

const patterns: Record<HapticPattern, number | number[]> = {
  light: 10,
  medium: 25,
  heavy: 50,
  success: [10, 50, 20],
  warning: [20, 40, 20, 40],
  error: [50, 30, 50, 30, 50],
  selection: 5,
};

/**
 * Verifica se o dispositivo suporta vibração
 */
export function isHapticsSupported(): boolean {
  return typeof navigator !== "undefined" && "vibrate" in navigator;
}

/**
 * Dispara feedback tátil
 * @param pattern - Tipo de padrão de vibração
 */
export function hapticFeedback(pattern: HapticPattern = "light"): void {
  if (!isHapticsSupported()) return;

  try {
    navigator.vibrate(patterns[pattern]);
  } catch {
    // Ignora erro silenciosamente se vibração não funcionar
  }
}

/**
 * Vibração customizada
 * @param duration - Duração em ms ou padrão [vibrar, pausar, vibrar, ...]
 */
export function vibrate(duration: number | number[]): void {
  if (!isHapticsSupported()) return;

  try {
    navigator.vibrate(duration);
  } catch {
    // Ignora erro silenciosamente
  }
}

/**
 * Para vibração atual
 */
export function stopVibration(): void {
  if (!isHapticsSupported()) return;

  try {
    navigator.vibrate(0);
  } catch {
    // Ignora erro silenciosamente
  }
}

// Atalhos para uso comum
export const haptics = {
  light: () => hapticFeedback("light"),
  medium: () => hapticFeedback("medium"),
  heavy: () => hapticFeedback("heavy"),
  success: () => hapticFeedback("success"),
  warning: () => hapticFeedback("warning"),
  error: () => hapticFeedback("error"),
  selection: () => hapticFeedback("selection"),
};
