/**
 * Normalize string for comparison (lowercase, trim)
 * @param {string} str
 * @returns {string}
 */
export const normalize = (str) => {
  if (!str) return ''
  return str.toString().toLowerCase().trim()
}

/**
 * Check if text includes search query (case-insensitive)
 * @param {string} text
 * @param {string} query
 * @returns {boolean}
 */
export const includesIgnoreCase = (text, query) => {
  return normalize(text).includes(normalize(query))
}

/**
 * Sanitize input to prevent XSS
 * @param {string} input
 * @returns {string}
 */
export const sanitizeInput = (input) => {
  if (!input) return ''
  return input.toString().replace(/[<>]/g, '')
}

/**
 * Generate unique ID
 * @returns {string}
 */
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}
