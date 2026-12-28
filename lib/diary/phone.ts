/** Returns the number in international form, or null when it is not valid. */
export function cleanPhone(text: string): string | null {
  const compact = text.replace(/[\s().-]/g, "").replace(/^00/, "+");

  const isLocalMobile = /^5\d{7}$/.test(compact);
  if (isLocalMobile) return `+230${compact}`;

  const isMobileWithoutPlus = /^2305\d{7}$/.test(compact);
  if (isMobileWithoutPlus) return `+${compact}`;

  const isInternational = /^\+[1-9]\d{7,14}$/.test(compact);
  return isInternational ? compact : null;
}
