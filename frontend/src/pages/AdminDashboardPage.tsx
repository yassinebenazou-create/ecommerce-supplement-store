import React from 'react';
import { Link } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import Meta from '../components/Meta';
import { useDashboardSummaryQuery } from '../features/admin/adminApiSlice';
import AdminStatusBadge from '../features/admin/AdminStatusBadge';
import { useI18n } from '../i18n/I18nProvider';
import {
  formatCompactNumber,
  formatCurrency,
  formatDate,
  getOrderStatus,
} from '../features/admin/adminUtils';

const AdminDashboardPage = () => {
  const { data, isLoading, isError, error } = useDashboardSummaryQuery();
  const { t } = useI18n();

  if (isLoading) {
    return <Loader />;
  }

  if (isError) {
    return <ErrorMessage error={error} />;
  }

  const metrics = [
    {
      label: t('admin.revenue'),
      value: formatCurrency(data?.metrics.totalSales || 0),
      icon: 'fas fa-dollar-sign',
    },
    {
      label: t('admin.ordersMetric'),
      value: formatCompactNumber(data?.metrics.totalOrders || 0),
      icon: 'fas fa-shopping-bag',
    },
    {
      label: t('admin.customers'),
      value: formatCompactNumber(data?.metrics.totalUsers || 0),
      icon: 'fas fa-user-friends',
    },
    {
      label: t('admin.productsMetric'),
      value: formatCompactNumber(data?.metrics.totalProducts || 0),
      icon: 'fas fa-capsules',
    },
  ];

  const highestSalesPoint = Math.max(
    ...(data?.salesSeries.map((item) => item.totalSales) || [1])
  );

  return (
    <>
      <Meta title="aloev-yassine Admin Dashboard" />

      <div className="admin-grid admin-grid-4">
        {metrics.map((metric) => (
          <article key={metric.label} className="admin-stat-card">
            <div className="admin-stat-icon">
              <i className={metric.icon}></i>
            </div>
            <div>
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
            </div>
          </article>
        ))}
      </div>

      <div className="admin-grid admin-grid-2">
        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <p className="admin-eyebrow">{t('admin.salesPerformance')}</p>
              <h2>{t('admin.paidSales')}</h2>
            </div>
          </div>

          {data?.salesSeries.length ? (
            <div className="admin-chart">
              {data.salesSeries.map((item) => (
                <div key={item.label} className="admin-chart-col">
                  <div
                    className="admin-chart-bar"
                    style={{
                      height: `${Math.max(
                        18,
                        (item.totalSales / highestSalesPoint) * 180
                      )}px`,
                    }}
                  ></div>
                  <strong>{formatCurrency(item.totalSales)}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="admin-empty-state">
              {t('admin.noPaidOrders')}
            </p>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <p className="admin-eyebrow">{t('admin.fulfillmentMix')}</p>
              <h2>{t('admin.ordersByStatus')}</h2>
            </div>
          </div>

          <div className="admin-status-stack">
            {data?.ordersByStatus.map((item) => (
              <div key={item.status} className="admin-status-row">
                <AdminStatusBadge status={item.status} />
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="admin-grid admin-grid-2">
        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <p className="admin-eyebrow">{t('admin.recentOrders')}</p>
              <h2>{t('admin.latestActivity')}</h2>
            </div>
            <Link to="/admin/orders" className="admin-secondary-link">
              {t('admin.viewAllOrders')}
            </Link>
          </div>

          <div className="admin-list">
            {data?.recentOrders.map((order) => (
              <Link
                key={order._id}
                to={`/admin/orders/${order._id}`}
                className="admin-list-item"
              >
                <div>
                  <strong>{order.user?.name || 'Guest customer'}</strong>
                  <span>{formatDate(order.createdAt)}</span>
                </div>
                <div className="admin-list-meta">
                  <AdminStatusBadge
                    status={getOrderStatus(order.status, order.isDelivered)}
                  />
                  <strong>{formatCurrency(order.totalPrice)}</strong>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <p className="admin-eyebrow">{t('admin.lowStockWatch')}</p>
              <h2>{t('admin.productsAttention')}</h2>
            </div>
            <Link to="/admin/products" className="admin-secondary-link">
              {t('admin.manageProducts')}
            </Link>
          </div>

          <div className="admin-list">
            {data?.lowStockProducts.length ? (
              data.lowStockProducts.map((product) => (
                <Link
                  key={product._id}
                  to={`/admin/products/${product._id}/edit`}
                  className="admin-list-item"
                >
                  <div>
                    <strong>{product.name}</strong>
                    <span>{product.category}</span>
                  </div>
                  <div className="admin-list-meta">
                    <span className="admin-stock-chip">
                      {product.countInStock} in stock
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <p className="admin-empty-state">
                {t('admin.noLowStock')}
              </p>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default AdminDashboardPage;
