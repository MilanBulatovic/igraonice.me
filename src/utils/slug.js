/**
 * Generate a URL-friendly slug from a string
 * @param {string} text - The text to convert to a slug
 * @returns {string} - The generated slug
 */
export default function generateSlug(text) {
  if (!text) return '';
  
  return text
    .toString()
    .toLowerCase()
    .trim()
    // Replace Cyrillic characters with Latin equivalents
    .replace(/а/g, 'a')
    .replace(/б/g, 'b')
    .replace(/в/g, 'v')
    .replace(/г/g, 'g')
    .replace(/д/g, 'd')
    .replace(/ђ/g, 'dj')
    .replace(/е/g, 'e')
    .replace(/ж/g, 'z')
    .replace(/з/g, 'z')
    .replace(/и/g, 'i')
    .replace(/ј/g, 'j')
    .replace(/к/g, 'k')
    .replace(/л/g, 'l')
    .replace(/љ/g, 'lj')
    .replace(/м/g, 'm')
    .replace(/н/g, 'n')
    .replace(/њ/g, 'nj')
    .replace(/о/g, 'o')
    .replace(/п/g, 'p')
    .replace(/р/g, 'r')
    .replace(/с/g, 's')
    .replace(/т/g, 't')
    .replace(/ћ/g, 'c')
    .replace(/у/g, 'u')
    .replace(/ф/g, 'f')
    .replace(/х/g, 'h')
    .replace(/ц/g, 'c')
    .replace(/ч/g, 'c')
    .replace(/џ/g, 'dz')
    .replace(/ш/g, 's')
    // Replace spaces and special characters with hyphens
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    // Replace multiple hyphens with a single hyphen
    .replace(/\-\-+/g, '-')
    // Remove leading and trailing hyphens
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

