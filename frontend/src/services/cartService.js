import { apiClient } from './api'

export const cartService = {
  get() {
    return apiClient.get('/cart/')
  },
  addItem(menuItemId, quantity = 1) {
    return apiClient.post('/cart/items/', { menu_item_id: menuItemId, quantity })
  },
  updateItem(itemId, quantity) {
    return apiClient.patch(`/cart/items/${itemId}/`, { quantity })
  },
  removeItem(itemId) {
    return apiClient.delete(`/cart/items/${itemId}/`)
  },
  clear() {
    return apiClient.post('/cart/clear/')
  },
  summary(payload) {
    return apiClient.post('/cart/summary/', payload)
  },
}
