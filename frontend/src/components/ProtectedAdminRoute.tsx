import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';

const ProtectedAdminRoute = () => {
  const location = useLocation();
  const user = useAppSelector((state) => state.auth.user);

  if (!user) {
    const redirect = encodeURIComponent(
      `${location.pathname}${location.search}`
    );

    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  if (!user.isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedAdminRoute;
