import http from '@/api/http'

/**
 * Search participants by name
 * @param {string} name
 * @returns {Promise}
 */
export const searchParticipants = async (name) => {
  const params = new URLSearchParams({
    action: 'search',
    name: name,
  })

  const response = await http.get(`?${params.toString()}`)
  return response.data
}
