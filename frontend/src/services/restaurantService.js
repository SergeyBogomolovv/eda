import { apiClient } from './api'

export const restaurantService = {
  list(params = {}) {
    return apiClient.get(`/restaurants/${toQuery(params)}`)
  },
  detail(id) {
    return apiClient.get(`/restaurants/${id}/`)
  },
  menu(id, params = {}) {
    return apiClient.get(`/restaurants/${id}/menu/${toQuery(params)}`)
  },
}

function toQuery(params) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  )
  return query.size ? `?${query}` : ''
}
