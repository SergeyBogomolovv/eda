import { apiClient } from './api'

function crud(resource) {
  return {
    list(params = {}) {
      return apiClient.get(`/admin/${resource}/${toQuery(params)}`)
    },
    detail(id) {
      return apiClient.get(`/admin/${resource}/${id}/`)
    },
    create(payload) {
      return apiClient.post(`/admin/${resource}/`, payload)
    },
    update(id, payload) {
      return apiClient.patch(`/admin/${resource}/${id}/`, payload)
    },
    remove(id) {
      return apiClient.delete(`/admin/${resource}/${id}/`)
    },
  }
}

function toQuery(params) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  )
  return query.size ? `?${query}` : ''
}

export const adminService = {
  dashboard() {
    return apiClient.get('/admin/dashboard/')
  },
  restaurants: crud('restaurants'),
  menuItems: crud('menu-items'),
  couriers: crud('couriers'),
  orders: {
    ...crud('orders'),
    changeStatus(id, payload) {
      return apiClient.post(`/admin/orders/${id}/change-status/`, payload)
    },
    assignCourier(id, payload) {
      return apiClient.post(`/admin/orders/${id}/assign-courier/`, payload)
    },
  },
  users: crud('users'),
  promocodes: crud('promocodes'),
}
