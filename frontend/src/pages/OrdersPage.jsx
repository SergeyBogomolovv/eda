import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, EmptyState, Price, Spinner } from '../components/ui'
import { getStatusTone, statusLabels } from '../features/orders/statuses'
import { orderService } from '../services/orderService'

export function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    orderService
      .list()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [])

  if (isLoading) {
    return <Spinner label="Загружаем заказы" />
  }

  if (error) {
    return <EmptyState title="Не удалось загрузить заказы" text={error} />
  }

  if (!orders.length) {
    return <EmptyState title="Заказов пока нет" text="Соберите корзину и оформите первый заказ." action={<Button as={Link} to="/">К ресторанам</Button>} />
  }

  return (
    <section className="orders-page">
      <div className="page-heading">
        <h1>Мои заказы</h1>
        <p>История оформленных заказов и текущие статусы доставки.</p>
      </div>
      <div className="orders-list">
        {orders.map((order) => (
          <Card key={order.id} className="order-card" as={Link} to={`/orders/${order.id}`}>
            <div>
              <h2>{order.order_number}</h2>
              <p>{order.restaurant?.name}</p>
            </div>
            <Badge tone={getStatusTone(order.status)}>{statusLabels[order.status]}</Badge>
            <Price value={order.total_price} />
          </Card>
        ))}
      </div>
    </section>
  )
}
