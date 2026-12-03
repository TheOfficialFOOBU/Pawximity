import * as Haptics from 'expo-haptics';

export async function lightImpact() {
  try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch { /* Unsupported device or test runtime. */ }
}

export async function mediumImpact() {
  try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch { /* Unsupported device or test runtime. */ }
}

export async function selectionHaptic() {
  try { await Haptics.selectionAsync(); } catch { /* Unsupported device or test runtime. */ }
}

export async function successHaptic() {
  try { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch { /* Unsupported device or test runtime. */ }
}
