import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Button } from '../ui/Button'
import { useAuth } from '../../context/useAuth'
import { useCart } from '../../context/useCart'

export function MainLayout() {
  const { isAuthenticated, isAdmin, logout } = useAuth()
  const { itemsCount } = useCart()
  const navigate = useNavigate()

  return (
    <div className='app-shell'>
      <header className='site-header'>
        <Link className='brand' to='/'>
          Яндекс Еда
        </Link>
        <nav className='site-nav' aria-label='Основная навигация'>
          <NavLink to='/'>Рестораны</NavLink>
          <NavLink to='/orders'>Заказы</NavLink>
          <NavLink to='/profile'>Профиль</NavLink>
          {isAdmin ? <NavLink to='/admin'>Админка</NavLink> : null}
        </nav>
        <div className='header-actions'>
          <Button
            type='button'
            variant='secondary'
            className='cart-button'
            onClick={() => navigate('/cart')}
          >
            Корзина
            {itemsCount > 0 ? <span className='cart-badge'>{itemsCount}</span> : null}
          </Button>
          {isAuthenticated ? (
            <Button type='button' variant='ghost' onClick={logout}>
              Выйти
            </Button>
          ) : (
            <Button type='button' onClick={() => navigate('/login')}>
              Войти
            </Button>
          )}
        </div>
      </header>
      <main className='main-content'>
        <Outlet />
      </main>
    </div>
  )
}
