import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { InlineLoader } from './components/common/Loader';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ComplaintsPage } from './pages/ComplaintsPage';
import { CouponsAuditPage } from './pages/CouponsAuditPage';
import { DashboardPage } from './pages/DashboardPage';
import { DeletedProfilesPage } from './pages/DeletedProfilesPage';
import { DeliveriesPage } from './pages/DeliveriesPage';
import { HelpManagerPage } from './pages/HelpManagerPage';
import { LoginPage } from './pages/LoginPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductsPage } from './pages/ProductsPage';
import { RiderBookingsPage } from './pages/RiderBookingsPage';
import { StoresPage } from './pages/StoresPage';
import { UsersPage } from './pages/UsersPage';

const AppRoutes: React.FC = () => {
  const { session, isHydrating } = useAuth();

  if (isHydrating) {
    return (
      <InlineLoader
        fullScreen
        label="Restoring Advayy Command session..."
      />
    );
  }

  if (!session) {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/users" element={<UsersPage />} />
      <Route path="/deleted-profiles" element={<DeletedProfilesPage />} />
      <Route path="/stores" element={<StoresPage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/deliveries" element={<DeliveriesPage />} />
      <Route path="/rider-bookings" element={<RiderBookingsPage />} />
      <Route path="/complaints" element={<ComplaintsPage />} />
      <Route path="/coupons-audit" element={<CouponsAuditPage />} />
      <Route path="/help-shortcuts" element={<HelpManagerPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export const App: React.FC = () => (
  <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
);

export default App;
