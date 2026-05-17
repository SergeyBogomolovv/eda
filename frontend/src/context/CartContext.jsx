import { useCallback, useEffect, useMemo, useState } from 'react'
import { cartService } from '../services/cartService'
import { useAuth } from './useAuth'
import { CartContext } from './cartContext'

const emptyCart = { items: [], items_total: '0.00', restaurant: null }

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [cart, setCart] = useState(emptyCart)

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(emptyCart)
      return emptyCart
    }

    const nextCart = await cartService.get()
    setCart(nextCart)
    return nextCart
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      cartService
        .get()
        .then(setCart)
        .catch(() => setCart(emptyCart))
    }
  }, [isAuthenticated])

  const visibleCart = isAuthenticated ? cart : emptyCart

  const itemsCount = useMemo(
    () => visibleCart.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0,
    [visibleCart],
  )

  const quantitiesByMenuItem = useMemo(() => {
    return Object.fromEntries((visibleCart.items || []).map((item) => [item.menu_item.id, item.quantity]))
  }, [visibleCart])

  async function addItem(menuItemId, quantity = 1) {
    const nextCart = await cartService.addItem(menuItemId, quantity)
    setCart(nextCart)
    return nextCart
  }

  async function updateItem(itemId, quantity) {
    const nextCart = await cartService.updateItem(itemId, quantity)
    setCart(nextCart)
    return nextCart
  }

  async function removeItem(itemId) {
    const nextCart = await cartService.removeItem(itemId)
    setCart(nextCart)
    return nextCart
  }

  async function clear() {
    const nextCart = await cartService.clear()
    setCart(nextCart)
    return nextCart
  }

  const value = {
    cart: visibleCart,
    setCart,
    itemsCount,
    quantitiesByMenuItem,
    refreshCart,
    addItem,
    updateItem,
    removeItem,
    clear,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
