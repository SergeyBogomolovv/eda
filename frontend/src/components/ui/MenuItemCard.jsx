import { Badge } from './Badge'
import { Button } from './Button'
import { Price } from './Price'

export function MenuItemCard({ item, onAdd, isAdding, quantityInCart = 0 }) {
  const hasInCart = quantityInCart > 0

  return (
    <article className={`menu-card card ${item.is_available ? '' : 'is-disabled'} ${hasInCart ? 'is-in-cart' : ''}`.trim()}>
      <img className="menu-card__image" src={item.image_url} alt="" loading="lazy" />
      <div className="menu-card__body">
        <div className="menu-card__top">
          <h3>{item.name}</h3>
          {item.discount_percent > 0 ? <Badge>{`-${item.discount_percent}%`}</Badge> : null}
        </div>
        <p>{item.description}</p>
        <div className="menu-card__footer">
          <div>
            <Price value={item.price} />
            {item.weight ? <span>{item.weight}</span> : null}
          </div>
          <Button type="button" size="sm" variant={hasInCart ? 'secondary' : 'primary'} disabled={!item.is_available || isAdding} onClick={() => onAdd(item)}>
            {item.is_available ? (hasInCart ? `В корзине: ${quantityInCart}` : 'Добавить') : 'Нет'}
          </Button>
        </div>
      </div>
    </article>
  )
}
