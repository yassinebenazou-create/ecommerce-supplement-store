import React from 'react';
import { Container } from 'react-bootstrap';
import {
  BrowserRouter as Router,
  Navigate,
  Outlet,
  Route,
  Routes,
  useParams,
} from 'react-router-dom';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import Footer from './components/Footer';
import Header from './components/Header';
import AdminLayout from './features/admin/AdminLayout';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminLiveMapPage from './pages/AdminLiveMapPage';
import AdminOrderDetailsPage from './pages/AdminOrderDetailsPage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import AdminProductFormPage from './pages/AdminProductFormPage';
import AdminProductsPage from './pages/AdminProductsPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AuthenticityPage from './pages/AuthenticityPage';
import CartPage from './pages/CartPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import LiveTrackerPage from './pages/LiveTrackerPage';
import OrderPage from './pages/OrderPage';
import PaymentPage from './pages/PaymentPage';
import PlaceOrderPage from './pages/PlaceOrderPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProductListPage from './pages/ProductListPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';
import ShippingPage from './pages/ShippingPage';

const StorefrontLayout = () => {
  return (
    <>
      <Header />
      <main
        className="py-3"
        style={{
          marginTop: '50px',
        }}
      >
        <Container>
          <Outlet />
        </Container>
      </main>
      <Footer />
    </>
  );
};

const LegacyAdminProductRedirect = () => {
  const params = useParams();

  return (
    <Navigate
      to={`/admin/products?page=${params.pageNumber || '1'}`}
      replace
    />
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductListPage />} />
          <Route path="/search/:keyword" element={<ProductListPage />} />
          <Route path="/page/:pageNumber" element={<ProductListPage />} />
          <Route
            path="/search/:keyword/page/:pageNumber"
            element={<ProductListPage />}
          />
          <Route
            path="/collections/:collection"
            element={<ProductListPage />}
          />
          <Route
            path="/collections/:collection/page/:pageNumber"
            element={<ProductListPage />}
          />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart/:productId" element={<CartPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/shipping" element={<ShippingPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/placeorder" element={<PlaceOrderPage />} />
          <Route path="/order/:id" element={<OrderPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/tracker" element={<LiveTrackerPage />} />
          <Route path="/authenticity" element={<AuthenticityPage />} />
          <Route path="/admin" element={<ProtectedAdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route
                index
                element={<Navigate to="/admin/dashboard" replace />}
              />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="live-map" element={<AdminLiveMapPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="products/new" element={<AdminProductFormPage />} />
              <Route
                path="products/:id/edit"
                element={<AdminProductFormPage />}
              />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="orders/:id" element={<AdminOrderDetailsPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>
          </Route>
        </Route>

        <Route
          path="/admin/userlist"
          element={<Navigate to="/admin/users" replace />}
        />
        <Route
          path="/admin/user/:id/edit"
          element={<Navigate to="/admin/users" replace />}
        />
        <Route
          path="/admin/productlist"
          element={<Navigate to="/admin/products" replace />}
        />
        <Route
          path="/admin/productlist/:pageNumber"
          element={<LegacyAdminProductRedirect />}
        />
        <Route
          path="/admin/product/:id/edit"
          element={<Navigate to="/admin/products" replace />}
        />
        <Route
          path="/admin/orderlist"
          element={<Navigate to="/admin/orders" replace />}
        />
      </Routes>
    </Router>
  );
}

export default App;
