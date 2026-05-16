import { NavLink, Outlet } from 'react-router-dom'

const adminLinks = [
  ['Панель', '/admin'],
  ['Рестораны', '/admin/restaurants'],
  ['Блюда', '/admin/menu-items'],
  ['Курьеры', '/admin/couriers'],
  ['Заказы', '/admin/orders'],
  ['Пользователи', '/admin/users'],
]

export function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <h1>Управление</h1>
        <nav aria-label="Навигация админки">
          {adminLinks.map(([label, href]) => (
            <NavLink key={href} to={href} end={href === '/admin'}>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="admin-content">
        <Outlet />
      </section>
    </div>
  )
}
