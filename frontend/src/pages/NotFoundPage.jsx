import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="empty-state">
      <h1>Страница пока не готова</h1>
      <p>Этот маршрут будет реализован на следующих этапах.</p>
      <Link to="/">Вернуться на главную</Link>
    </section>
  )
}
