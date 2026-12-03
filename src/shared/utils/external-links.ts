export function getSafePhoneUrl(phone?: string | null): string | null {
  const normalized = phone?.trim().replace(/[ ()-]/g, '');
  return normalized && /^\+?\d{6,15}$/.test(normalized) ? `tel:${normalized}` : null;
}

export function getSafeHttpsUrl(value?: string | null, allowBareHost = false): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const candidate = allowBareHost && !/^[a-z][a-z\d+.-]*:/i.test(trimmed) ? `https://${trimmed}` : trimmed;
  try {
    const url = new URL(candidate);
    return url.protocol === 'https:' && url.hostname && !url.username && !url.password ? url.toString() : null;
  } catch {
    return null;
  }
}
