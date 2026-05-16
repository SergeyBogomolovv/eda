export function Price({ value }) {
  const number = Number(value || 0)
  return <span className="price">{number.toLocaleString('ru-RU')} ₽</span>
}
