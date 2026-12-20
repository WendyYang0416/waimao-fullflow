import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from '@/App';
import AppLayout from '@/layouts/AppLayout';

// 页面按模块懒加载，首屏只加载工作台
const DashboardPage = lazy(() => import('@/pages/Dashboard'));
const ProductsPage = lazy(() => import('@/pages/Products'));
const CustomersPage = lazy(() => import('@/pages/Customers'));
const OrdersPage = lazy(() => import('@/pages/Orders'));
const DocumentsPage = lazy(() => import('@/pages/Documents'));
const CompliancePage = lazy(() => import('@/pages/Compliance'));
const ShippingPage = lazy(() => import('@/pages/Shipping'));
const SettingsPage = lazy(() => import('@/pages/Settings'));
const NotFoundPage = lazy(() => import('@/pages/NotFound'));

/** 全站路由表 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        element: <AppLayout />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'products', element: <ProductsPage /> },
          { path: 'customers', element: <CustomersPage /> },
          { path: 'orders', element: <OrdersPage /> },
          { path: 'documents', element: <DocumentsPage /> },
          { path: 'compliance', element: <CompliancePage /> },
          { path: 'shipping', element: <ShippingPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
