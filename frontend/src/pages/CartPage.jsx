import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, EmptyState, Price, QuantityStepper, Spinner } from '../components/ui'
import { useCart } from '../context/useCart'

export function CartPage() {
  const { cart, updateItem, removeItem: removeCartItem, clear: clearUserCart } = useCart()
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState('')

  async function updateQuantity(itemId, quantity) {
    setError('')
    setIsUpdating(true)
    try {
      await updateItem(itemId, quantity)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsUpdating(false)
    }
  }

  async function removeItem(itemId) {
    setError('')
    setIsUpdating(true)
    try {
      await removeCartItem(itemId)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsUpdating(false)
    }
  }

  async function clearCart() {
    setError('')
    setIsUpdating(true)
    try {
      await clearUserCart()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsUpdating(false)
    }
  }

  if (!cart) {
    return <Spinner label="Загружаем корзину" />
  }

  const items = cart?.items || []
  const deliveryPrice = items.length ? 150 : 0
  const total = Number(cart?.items_total || 0) + deliveryPrice

  if (!items.length) {
    return (
      <EmptyState
        title="Корзина пуста"
        text="Добавьте блюда из ресторана, чтобы оформить заказ."
        action={<Button as={Link} to="/">К ресторанам</Button>}
      />
    )
  }

  return (
    <section className="cart-page">
      <div className="page-heading">
        <h1>Корзина</h1>
        <p>{cart.restaurant?.name}</p>
      </div>
      {error ? <Alert>{error}</Alert> : null}
      {isUpdating ? <Spinner label="Обновляем корзину" /> : null}
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <Card key={item.id} className="cart-item">
              <img src={item.menu_item.image_url} alt="" />
              <div>
                <h2>{item.menu_item.name}</h2>
                <p>{item.menu_item.description}</p>
                <Price value={item.price} />
              </div>
              <QuantityStepper value={item.quantity} onChange={(quantity) => updateQuantity(item.id, quantity)} />
              <Button type="button" variant="ghost" size="sm" onClick={() => removeItem(item.id)}>
                Удалить
              </Button>
            </Card>
          ))}
        </div>
        <Card className="summary-card">
          <h2>Итого</h2>
          <SummaryRow label="Блюда" value={cart.items_total} />
          <SummaryRow label="Доставка" value={deliveryPrice} />
          <SummaryRow label="К оплате" value={total} strong />
          <Button as={Link} to="/checkout">
            Оформить
          </Button>
          <Button type="button" variant="ghost" onClick={clearCart}>
            Очистить корзину
          </Button>
        </Card>
      </div>
    </section>
  )
}

function SummaryRow({ label, value, strong = false }) {
  return (
    <div className={`summary-row ${strong ? 'summary-row--strong' : ''}`}>
      <span>{label}</span>
      <Price value={value} />
    </div>
  )
}
