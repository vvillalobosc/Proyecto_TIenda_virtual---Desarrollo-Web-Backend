import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';

import { ShopLayout } from './shop/layouts/ShopLayout';
import { HomePage } from './shop/pages/home/HomePage';
import { ProductPage } from './shop/pages/product/ProductPage';
import { GenderPage } from './shop/pages/gender/GenderPage';
import { CartPage } from './shop/pages/cart/CartPage';
import { MyOrdersPage } from './shop/pages/orders/MyOrdersPage';
import { AdminOrdersPage } from './admin/pages/orders/AdminOrdersPage';
import { AdminUsersPage } from './admin/pages/users/AdminUsersPage';
import { AdminAccessLogsPage } from './admin/pages/access-logs/AdminAccessLogsPage';
import { ProfilePage } from './shop/pages/profile/ProfilePage';

import { LoginPage } from './auth/pages/login/LoginPage';
import { ForgotPasswordPage } from './auth/pages/login/ForgotPasswordPage';
import { ResetPasswordPage } from './auth/pages/login/ResetPasswordPage';
import { RegisterPage } from './auth/pages/register/RegisterPage';

import { DashboardPage } from './admin/pages/dashboard/DashboardPage';
import { AdminProductPage } from './admin/pages/product/AdminProductPage';
import { AdminProductsPage } from './admin/pages/products/AdminProductsPage';

import {
  AdminRoute,
  AuthenticatedRoute,
  NotAuthenticatedRoute,
} from './components/routes/ProtectedRoutes';

const AuthLayout = lazy(() => import('./auth/layouts/AuthLayout'));
const AdminLayout = lazy(() => import('./admin/layouts/AdminLayout'));

export const appRouter = createBrowserRouter([
  // Main routes
  {
    path: '/',
    element: <ShopLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'product/:idSlug',
        element: <ProductPage />,
      },
      {
        path: 'gender/:gender',
        element: <GenderPage />,
      },
      {
        path: 'cart',
        element: <AuthenticatedRoute><CartPage /></AuthenticatedRoute>,
      },
      {
        path: 'orders',
        element: <AuthenticatedRoute><MyOrdersPage /></AuthenticatedRoute>,
      },
      {
        path: 'profile',
        element: <AuthenticatedRoute><ProfilePage /></AuthenticatedRoute>,
      },
    ],
  },

  // Auth Routes
  {
    path: '/auth',
    element: <AuthLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/auth/login" />,
      },
      {
        path: 'login',
        element: (
          <NotAuthenticatedRoute>
            <LoginPage />
          </NotAuthenticatedRoute>
        ),
      },
      {
        path: 'forgot-password',
        element: <ForgotPasswordPage />,
      },
      {
        path: 'reset-password',
        element: <ResetPasswordPage />,
      },
      {
        path: 'register',
        element: (
          <NotAuthenticatedRoute>
            <RegisterPage />
          </NotAuthenticatedRoute>
        ),
      },
    ],
  },
  // Admin Routes
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'products',
        element: <AdminProductsPage />,
      },
      {
        path: 'products/:id',
        element: <AdminProductPage />,
      },
      {
        path: 'orders',
        element: <AdminOrdersPage />,
      },
      {
        path: 'users',
        element: <AdminUsersPage />,
      },
      {
        path: 'access-logs',
        element: <AdminAccessLogsPage />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" />,
  },
]);
