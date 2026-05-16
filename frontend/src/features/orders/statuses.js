export const orderStatuses = [
  { value: 'created', label: 'Создан' },
  { value: 'accepted', label: 'Принят' },
  { value: 'cooking', label: 'Готовится' },
  { value: 'waiting_courier', label: 'Ожидает курьера' },
  { value: 'handed_to_courier', label: 'Передан курьеру' },
  { value: 'courier_on_way', label: 'Курьер в пути' },
  { value: 'delivered', label: 'Доставлен' },
]

export const statusLabels = {
  created: 'Создан',
  accepted: 'Принят',
  cooking: 'Готовится',
  waiting_courier: 'Ожидает курьера',
  handed_to_courier: 'Передан курьеру',
  courier_on_way: 'Курьер в пути',
  delivered: 'Доставлен',
  cancelled: 'Отменен',
}

export function getStatusTone(status) {
  if (status === 'delivered') return 'success'
  if (status === 'cancelled') return 'danger'
  return 'neutral'
}
