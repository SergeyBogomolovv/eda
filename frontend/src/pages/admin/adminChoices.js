export const restaurantCategories = [
  ['pizza', 'Пицца'],
  ['sushi', 'Суши'],
  ['burgers', 'Бургеры'],
  ['cafe', 'Кафе'],
  ['desserts', 'Десерты'],
  ['drinks', 'Напитки'],
  ['other', 'Другое'],
]

export const restaurantStatuses = [
  ['open', 'Открыт'],
  ['closed', 'Закрыт'],
  ['hidden', 'Скрыт'],
]

export const menuCategories = [
  ['main', 'Основные блюда'],
  ['snacks', 'Закуски'],
  ['soups', 'Супы'],
  ['salads', 'Салаты'],
  ['drinks', 'Напитки'],
  ['desserts', 'Десерты'],
  ['other', 'Другое'],
]

export const courierTransports = [
  ['walk', 'Пешком'],
  ['bike', 'Велосипед'],
  ['car', 'Автомобиль'],
]

export const courierStatuses = [
  ['free', 'Свободен'],
  ['busy', 'Занят'],
  ['inactive', 'Отключен'],
]

export const orderStatuses = [
  ['created', 'Создан'],
  ['accepted', 'Принят'],
  ['cooking', 'Готовится'],
  ['waiting_courier', 'Ожидает курьера'],
  ['handed_to_courier', 'Передан курьеру'],
  ['courier_on_way', 'Курьер в пути'],
  ['delivered', 'Доставлен'],
  ['cancelled', 'Отменен'],
]

export const userRoles = [
  ['user', 'Пользователь'],
  ['admin', 'Администратор'],
]

export const historyActors = [
  ['system', 'Система'],
  ['admin', 'Администратор'],
  ['user', 'Пользователь'],
]

export const statusLabels = Object.fromEntries([...restaurantStatuses, ...courierStatuses, ...orderStatuses])
export const restaurantCategoryLabels = Object.fromEntries(restaurantCategories)
export const menuCategoryLabels = Object.fromEntries(menuCategories)
export const courierTransportLabels = Object.fromEntries(courierTransports)
export const userRoleLabels = Object.fromEntries(userRoles)
export const historyActorLabels = Object.fromEntries(historyActors)

export function choiceLabel(labels, value) {
  return labels[value] || value || '—'
}
