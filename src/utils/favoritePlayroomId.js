/**
 * Jedinstveni ID za favorites (playrooms.id je integer u bazi).
 * Sprečava promasaje Set-a zbog string vs number (npr. 12 vs "12").
 */
export function normalizeFavoritePlayroomId(id) {
  if (id == null || id === "") return NaN;
  const n = parseInt(String(id).trim(), 10);
  return Number.isFinite(n) && n > 0 ? n : NaN;
}

export function sameFavoritePlayroomId(a, b) {
  return normalizeFavoritePlayroomId(a) === normalizeFavoritePlayroomId(b);
}
