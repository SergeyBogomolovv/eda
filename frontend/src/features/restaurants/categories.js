export const restaurantCategories = [
  { value: '', label: 'Все' },
  { value: 'pizza', label: 'Пицца' },
  { value: 'sushi', label: 'Суши' },
  { value: 'burgers', label: 'Бургеры' },
  { value: 'cafe', label: 'Кафе' },
  { value: 'desserts', label: 'Десерты' },
  { value: 'drinks', label: 'Напитки' },
]

export const menuCategories = [
  { value: '', label: 'Все' },
  { value: 'main', label: 'Основные' },
  { value: 'snacks', label: 'Закуски' },
  { value: 'soups', label: 'Супы' },
  { value: 'salads', label: 'Салаты' },
  { value: 'drinks', label: 'Напитки' },
  { value: 'desserts', label: 'Десерты' },
]

export const categoryLabels = Object.fromEntries([...restaurantCategories, ...menuCategories].map((item) => [item.value, item.label]))
