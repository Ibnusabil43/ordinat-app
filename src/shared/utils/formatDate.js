import dayjs from 'dayjs'
import 'dayjs/locale/id'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)
dayjs.locale('id')

/**
 * Format timestamp to readable format
 * @param {string|Date} date
 * @param {string} format - default: 'DD MMM YYYY HH:mm'
 * @returns {string}
 */
export const formatDate = (date, format = 'DD MMM YYYY HH:mm') => {
  if (!date) return '-'
  return dayjs(date).format(format)
}

/**
 * Format timestamp to relative time (e.g., "2 jam yang lalu")
 * @param {string|Date} date
 * @returns {string}
 */
export const formatRelative = (date) => {
  if (!date) return '-'
  return dayjs(date).fromNow()
}

/**
 * Format timestamp to time only
 * @param {string|Date} date
 * @returns {string}
 */
export const formatTime = (date) => {
  if (!date) return '-'
  return dayjs(date).format('HH:mm')
}

/**
 * Format timestamp to date only
 * @param {string|Date} date
 * @returns {string}
 */
export const formatDateOnly = (date) => {
  if (!date) return '-'
  return dayjs(date).format('DD MMM YYYY')
}
