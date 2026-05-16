import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../components/layout/AdminLayout'
import { MainLayout } from '../components/layout/MainLayout'
import { ProtectedRoute } from '../components/routes/ProtectedRoute'
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage'
import { AdminCouriersPage } from '../pages/admin/AdminCouriersPage'
import { AdminMenuItemsPage } from '../pages/admin/AdminMenuItemsPage'
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage'
import { AdminRestaurantsPage } from '../pages/admin/AdminRestaurantsPage'
import { AdminUsersPage } from '../pages/admin/AdminUsersPage'
import { HomePage } from '../pages/HomePage'
import { LoginPage } from '../pages/LoginPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { CartPage } from '../pages/CartPage'
import { CheckoutPage } from '../pages/CheckoutPage'
import { OrderDetailPage } from '../pages/OrderDetailPage'
import { OrdersPage } from '../pages/OrdersPage'
import { ProfilePage } from '../pages/ProfilePage'
import { RegisterPage } from '../pages/RegisterPage'
import { RestaurantPage } from '../pages/RestaurantPage'

export function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="restaurants/:id" element={<RestaurantPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="restaurants" element={<AdminRestaurantsPage />} />
            <Route path="restaurants/new" element={<AdminRestaurantsPage mode="new" />} />
            <Route path="restaurants/:id/edit" element={<AdminRestaurantsPage mode="edit" />} />
            <Route path="menu-items" element={<AdminMenuItemsPage />} />
            <Route path="menu-items/new" element={<AdminMenuItemsPage mode="new" />} />
            <Route path="menu-items/:id/edit" element={<AdminMenuItemsPage mode="edit" />} />
            <Route path="couriers" element={<AdminCouriersPage />} />
            <Route path="couriers/new" element={<AdminCouriersPage mode="new" />} />
            <Route path="couriers/:id/edit" element={<AdminCouriersPage mode="edit" />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="orders/:id" element={<AdminOrdersPage mode="detail" />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="users/:id" element={<AdminUsersPage mode="detail" />} />
          </Route>
        </Route>

        <Route path="admin/*" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
