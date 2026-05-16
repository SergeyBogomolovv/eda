import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Alert, Badge, CategoryTabs, EmptyState, MenuItemCard, Spinner } from '../components/ui'
import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'
import { menuCategories } from '../features/restaurants/categories'
import { restaurantService } from '../services/restaurantService'

export function RestaurantPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { addItem, quantitiesByMenuItem } = useCart()
  const [restaurant, setRestaurant] = useState(null)
  const [menuItems, setMenuItems] = useState([])
  const [category, setCategory] = useState('')
  const [addingId, setAddingId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    Promise.all([restaurantService.detail(id), restaurantService.menu(id)])
      .then(([restaurantData, menuData]) => {
        setRestaurant(restaurantData)
        setMenuItems(menuData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [id])

  const filteredMenu = useMemo(() => {
    if (!category) return menuItems
    return menuItems.filter((item) => item.category === category)
  }, [menuItems, category])

  async function handleAdd(item) {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/restaurants/${id}` } } })
      return
    }
    setError('')
    setNotice('')
    setAddingId(item.id)
    try {
      const nextCart = await addItem(item.id, 1)
      const cartItem = nextCart.items.find((cartItem) => cartItem.menu_item.id === item.id)
      setNotice(`${item.name} добавлено в корзину. Сейчас: ${cartItem?.quantity || 1}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setAddingId(null)
    }
  }

  if (isLoading) {
    return <Spinner label="Загружаем ресторан" />
  }

  if (!restaurant) {
    return <EmptyState title="Ресторан не найден" />
  }

  return (
    <section className="restaurant-page">
      <div className="restaurant-hero">
        <img src={restaurant.image_url} alt="" />
        <div>
          <Badge tone={restaurant.status === 'open' ? 'success' : 'neutral'}>{restaurant.status === 'open' ? 'Открыто' : 'Закрыто'}</Badge>
          <h1>{restaurant.name}</h1>
          <p>{restaurant.description}</p>
          <div className="restaurant-hero__meta">
            <span>Рейтинг {restaurant.rating}</span>
            <span>
              {restaurant.delivery_time_min}-{restaurant.delivery_time_max} мин
            </span>
            <span>{restaurant.address}</span>
          </div>
        </div>
      </div>

      <div className="sticky-tabs">
        <CategoryTabs categories={menuCategories} value={category} onChange={setCategory} />
      </div>

      {notice ? <div className="toast-notice">{notice}</div> : null}
      {error ? <Alert>{error}</Alert> : null}

      {filteredMenu.length === 0 ? <EmptyState title="В этой категории пока нет блюд" /> : null}
      <div className="menu-grid">
        {filteredMenu.map((item) => (
          <MenuItemCard
            key={item.id}
            item={item}
            onAdd={handleAdd}
            isAdding={addingId === item.id}
            quantityInCart={quantitiesByMenuItem[item.id] || 0}
          />
        ))}
      </div>
    </section>
  )
}
