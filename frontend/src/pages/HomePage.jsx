import { useEffect, useState } from 'react'
import { Alert, CategoryTabs, EmptyState, RestaurantCard, SearchInput, Spinner } from '../components/ui'
import { restaurantCategories } from '../features/restaurants/categories'
import { restaurantService } from '../services/restaurantService'

export function HomePage() {
  const [restaurants, setRestaurants] = useState([])
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(true)
      restaurantService
        .list({ category, search })
        .then(setRestaurants)
        .catch((err) => setError(err.message))
        .finally(() => setIsLoading(false))
    }, 180)

    return () => clearTimeout(timer)
  }, [category, search])

  return (
    <section className="home-page">
      <div className="hero-section hero-section--catalog">
        <div>
          <p className="eyebrow">Доставка еды рядом</p>
          <h1>Рестораны, блюда и быстрый заказ</h1>
          <p className="hero-copy">Выберите кухню, откройте меню и соберите корзину за пару минут.</p>
        </div>
        <div className="search-panel">
          <SearchInput value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Название ресторана" />
          <div className="promo-strip">
            <strong>FOOD10</strong>
            <span>Промокод на скидку 10% при оформлении заказа</span>
          </div>
        </div>
      </div>

      <CategoryTabs categories={restaurantCategories} value={category} onChange={setCategory} />

      {error ? <Alert>{error}</Alert> : null}
      {isLoading ? <Spinner label="Загружаем рестораны" /> : null}
      {!isLoading && restaurants.length === 0 ? <EmptyState title="Рестораны не найдены" text="Попробуйте изменить поиск или категорию." /> : null}
      {!isLoading && restaurants.length > 0 ? (
        <div className="restaurant-grid">
          {restaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      ) : null}
    </section>
  )
}
