import React, { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { useI18n } from '../../i18n/I18nProvider';
import { setUser } from '../auth/authSlice';

const navItems = [
  {
    to: '/admin/dashboard',
    labelKey: 'nav.dashboard',
    icon: 'fas fa-chart-line',
  },
  {
    to: '/admin/products',
    labelKey: 'nav.products',
    icon: 'fas fa-dumbbell',
  },
  { to: '/admin/orders', labelKey: 'nav.orders', icon: 'fas fa-box-open' },
  { to: '/admin/users', labelKey: 'nav.users', icon: 'fas fa-users' },
  {
    to: '/admin/live-map',
    labelKey: 'nav.liveMap',
    icon: 'fas fa-map-marked-alt',
  },
];

const pageTitleMap: Record<string, string> = {
  '/admin/dashboard': 'admin.dashboardTitle',
  '/admin/products': 'admin.productsTitle',
  '/admin/orders': 'admin.ordersTitle',
  '/admin/users': 'admin.usersTitle',
  '/admin/live-map': 'admin.liveMapTitle',
};

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useAppDispatch();
  const location = useLocation();
  const user = useAppSelector((state) => state.auth.user);
  const { t } = useI18n();

  const pageTitle = useMemo(() => {
    const match = Object.keys(pageTitleMap).find((path) =>
      location.pathname.startsWith(path)
    );

    return match ? t(pageTitleMap[match]) : t('nav.dashboard');
  }, [location.pathname, t]);

  const logoutHandler = () => {
    dispatch(setUser(null));
  };

  return (
    <div className="admin-layout">
      <div className="admin-hero">
        <div>
          <p className="admin-eyebrow">{t('nav.admin')}</p>
          <h1>{pageTitle}</h1>
          <span className="admin-hero-subtitle">
            {t('admin.heroSubtitle')}
          </span>
        </div>
        <div className="admin-topbar-actions">
          <Link to="/admin/products/new" className="admin-primary-link">
            {t('admin.newProduct')}
          </Link>
          <div className="admin-user-chip">
            <span>{user?.name}</span>
            <small>{t('admin.storeAdmin')}</small>
          </div>
          <button
            type="button"
            className="admin-ghost-btn"
            onClick={logoutHandler}
          >
            {t('admin.signOut')}
          </button>
        </div>
      </div>

      <div className="admin-shell">
        <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="admin-brand">
            <span className="admin-brand-mark">AY</span>
            <div>
              <strong>aloev-yassine</strong>
              <span>{t('admin.storeAdmin')}</span>
            </div>
          </div>

          <nav className="admin-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? 'active' : ''}`
                }
                onClick={() => setSidebarOpen(false)}
              >
                <i className={item.icon}></i>
                <span>{t(item.labelKey)}</span>
              </NavLink>
            ))}
          </nav>

          <div className="admin-sidebar-footer">
            <p>{t('admin.heroSubtitle')}</p>
            <Link to="/" className="admin-secondary-link">
              {t('admin.openStorefront')}
            </Link>
          </div>
        </aside>

        {sidebarOpen && (
          <button
            type="button"
            className="admin-sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin navigation"
          ></button>
        )}

        <div className="admin-main">
          <header className="admin-topbar">
            <div className="admin-page-head">
              <Button
                type="button"
                variant="link"
                className="admin-menu-btn"
                onClick={() => setSidebarOpen((current) => !current)}
              >
                <i className="fas fa-bars"></i>
              </Button>
              <div className="admin-page-headline">
                <p className="admin-eyebrow">{t('admin.overview')}</p>
                <h1>{pageTitle}</h1>
              </div>
            </div>
          </header>

          <section className="admin-content">
            <Outlet />
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
