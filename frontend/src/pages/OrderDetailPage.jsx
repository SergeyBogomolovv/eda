import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, Price, Spinner } from '../components/ui'
import { getStatusTone, orderStatuses, statusLabels } from '../features/orders/statuses'
import { orderService } from '../services/orderService'

export function OrderDetailPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [remainingMinutes, setRemainingMinutes] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    orderService
      .detail(id)
      .then((orderData) => {
        setOrder(orderData)
        setRemainingMinutes(calculateRemainingMinutes(orderData))
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [id])

  async function cancelOrder() {
    setError('')
    try {
      const nextOrder = await orderService.cancel(id)
      setOrder(nextOrder)
      setRemainingMinutes(calculateRemainingMinutes(nextOrder))
    } catch (err) {
      setError(err.message)
    }
  }

  async function simulateStep() {
    setError('')
    try {
      const nextOrder = await orderService.simulateStep(id)
      setOrder(nextOrder)
      setRemainingMinutes(calculateRemainingMinutes(nextOrder))
    } catch (err) {
      setError(err.message)
    }
  }

  if (isLoading) {
    return <Spinner label="Загружаем заказ" />
  }

  if (!order) {
    return <Alert>{error || 'Заказ не найден'}</Alert>
  }

  const canCancel = ['created', 'accepted'].includes(order.status)
  const isFinal = ['delivered', 'cancelled'].includes(order.status)
  const needsCourier = order.receive_type === 'delivery' && !order.courier
  const canSimulate = !isFinal && !needsCourier

  return (
    <section className="order-detail-page">
      <div className="page-heading page-heading--row">
        <div>
          <h1>{order.order_number}</h1>
          <p>{order.restaurant?.name}</p>
        </div>
        <Badge tone={getStatusTone(order.status)}>{statusLabels[order.status]}</Badge>
      </div>
      {error ? <Alert>{error}</Alert> : null}
      <Card className="tracking-card">
        <div>
          <h2>Отслеживание</h2>
          <p>
            {order.status === 'delivered'
              ? 'Заказ доставлен'
              : order.status === 'cancelled'
                ? 'Заказ отменен'
                : needsCourier
                  ? 'Ожидаем назначения курьера'
                  : remainingMinutes === 0
                  ? 'Курьер скоро будет'
                  : `Осталось примерно ${remainingMinutes} мин`}
          </p>
        </div>
        <div className="progress-steps">
          {orderStatuses.map((status) => (
            <div key={status.value} className={isStepDone(order.status, status.value) ? 'is-done' : ''}>
              <span />
              <p>{status.label}</p>
            </div>
          ))}
        </div>
        <div className="tracking-actions">
          {canCancel ? (
            <Button type="button" variant="secondary" onClick={cancelOrder}>
              Отменить заказ
            </Button>
          ) : null}
          {!isFinal ? (
            <Button type="button" variant="ghost" disabled={!canSimulate} onClick={simulateStep}>
              Симулировать шаг
            </Button>
          ) : null}
        </div>
      </Card>
      <div className="order-detail-grid">
        <Card className="order-items-card">
          <h2>Состав заказа</h2>
          {order.items.map((item) => (
            <div className="summary-line" key={item.id}>
              <span>
                {item.item_name} x {item.quantity}
              </span>
              <Price value={item.total_price} />
            </div>
          ))}
          <div className="summary-row summary-row--strong">
            <span>Итого</span>
            <Price value={order.total_price} />
          </div>
        </Card>
        <Card className="order-info-card">
          <h2>Доставка</h2>
          <p>{order.receive_type === 'delivery' ? order.delivery_address : 'Самовывоз'}</p>
          <p>{order.contact_phone}</p>
          {order.courier ? <p>Курьер: {order.courier.name}</p> : <p>Курьер еще не назначен</p>}
        </Card>
      </div>
    </section>
  )
}

function isStepDone(currentStatus, stepStatus) {
  if (currentStatus === 'cancelled') return false
  return orderStatuses.findIndex((item) => item.value === stepStatus) <= orderStatuses.findIndex((item) => item.value === currentStatus)
}

function calculateRemainingMinutes(order) {
  if (!order?.estimated_delivery_time || ['delivered', 'cancelled'].includes(order.status)) return null
  const diff = new Date(order.estimated_delivery_time).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / 60000))
}
