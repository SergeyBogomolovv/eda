import { Link } from 'react-router-dom'
import { Badge } from './Badge'

export function RestaurantCard({ restaurant }) {
  return (
    <Link className="restaurant-card card" to={`/restaurants/${restaurant.id}`}>
      <img className="restaurant-card__image" src={restaurant.image_url} alt="" loading="lazy" />
      <div className="restaurant-card__body">
        <div>
          <h2>{restaurant.name}</h2>
          <p>{restaurant.description}</p>
        </div>
        <Badge tone={restaurant.status === 'open' ? 'success' : 'neutral'}>{restaurant.rating}</Badge>
      </div>
      <div className="restaurant-card__meta">
        <span>
          {restaurant.delivery_time_min}-{restaurant.delivery_time_max} мин
        </span>
        <span>{restaurant.status === 'open' ? 'Открыто' : 'Закрыто'}</span>
      </div>
    </Link>
  )
}
