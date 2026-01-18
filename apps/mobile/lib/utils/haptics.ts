import * as Haptics from 'expo-haptics';

type HapticPattern = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection';

/**
 * Light haptic feedback for button taps
 */
export function lightHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * Medium haptic feedback for selections
 */
export function mediumHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/**
 * Heavy haptic feedback for important actions
 */
export function heavyHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

/**
 * Success haptic feedback
 */
export function successHaptic() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

/**
 * Warning haptic feedback
 */
export function warningHaptic() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}

/**
 * Error haptic feedback
 */
export function errorHaptic() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
}

/**
 * Selection haptic feedback (for pickers, toggles)
 */
export function selectionHaptic() {
  Haptics.selectionAsync();
}

/**
 * Dispara feedback tátil baseado no padrão
 * @param pattern - Tipo de padrão de haptic
 */
export function hapticFeedback(pattern: HapticPattern = 'light'): void {
  switch (pattern) {
    case 'light':
      lightHaptic();
      break;
    case 'medium':
      mediumHaptic();
      break;
    case 'heavy':
      heavyHaptic();
      break;
    case 'success':
      successHaptic();
      break;
    case 'warning':
      warningHaptic();
      break;
    case 'error':
      errorHaptic();
      break;
    case 'selection':
      selectionHaptic();
      break;
  }
}

// Atalhos para uso comum (compatível com web)
export const haptics = {
  light: lightHaptic,
  medium: mediumHaptic,
  heavy: heavyHaptic,
  success: successHaptic,
  warning: warningHaptic,
  error: errorHaptic,
  selection: selectionHaptic,
};
