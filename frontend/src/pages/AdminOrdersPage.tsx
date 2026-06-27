import React, { useEffect, useState } from 'react';
import { Button, Form, Table } from 'react-bootstrap';
import { Link, useSearchParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import Meta from '../components/Meta';
import { useToast } from '../components/ToastProvider';
import AdminPagination from '../features/admin/AdminPagination';
import AdminStatusBadge from '../features/admin/AdminStatusBadge';
import { useI18n } from '../i18n/I18nProvider';
import {
  adminOrderStatuses,
  formatCurrency,
  formatDate,
  getOrderStatus,
} from '../features/admin/adminUtils';
import {
  OrderStatus,
  useMarkOrderDeliveredMutation,
  useOrderListQuery,
  useUpdateOrderStatusMutation,
} from '../features/order/orderApiSlice';

const AdminOrdersPage = () => {
  const { showToast } = useToast();
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') || 1);
  const status = searchParams.get('status') || 'All';
  const [draftStatuses, setDraftStatuses] = useState<Record<string, OrderStatus>>(
    {}
  );

  const { data, isLoading, isError, error, refetch } = useOrderListQuery({
    page,
    status,
    pageSize: 8,
  });
  const [updateOrderStatus, updateState] = useUpdateOrderStatusMutation();
  const [markOrderDelivered, deliverState] = useMarkOrderDeliveredMutation();

  useEffect(() => {
    if (data?.orders.length) {
      setDraftStatuses(
        data.orders.reduce<Record<string, OrderStatus>>((acc, order) => {
          acc[order._id] = getOrderStatus(
            order.status,
            order.isDelivered
          ) as OrderStatus;
          return acc;
        }, {})
      );
    }
  }, [data?.orders]);

  const setStatusFilter = (nextStatus: string) => {
    const params = new URLSearchParams();
    params.set('page', '1');
    if (nextStatus !== 'All') {
      params.set('status', nextStatus);
    }
    setSearchParams(params);
  };

  const saveStatus = async (orderId: string) => {
    try {
      await updateOrderStatus({
        orderId,
        status: draftStatuses[orderId],
      }).unwrap();
      showToast({
        title: 'Order updated',
        message: 'The order status was updated successfully.',
      });
      refetch();
    } catch (requestError) {
      console.error(requestError);
      showToast({
        title: 'Update failed',
        message: 'The order status could not be updated.',
        variant: 'danger',
      });
    }
  };

  const deliverOrder = async (orderId: string) => {
    try {
      await markOrderDelivered(orderId).unwrap();
      showToast({
        title: 'Order delivered',
        message: 'The order has been marked as delivered.',
      });
      refetch();
    } catch (requestError) {
      console.error(requestError);
      showToast({
        title: 'Delivery update failed',
        message: 'The order could not be marked as delivered.',
        variant: 'danger',
      });
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (isError) {
    return <ErrorMessage error={error} />;
  }

  return (
    <>
      <Meta title="aloev-yassine Admin Orders" />

      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">{t('admin.fulfillment')}</p>
            <h2>{t('admin.ordersManagement')}</h2>
          </div>
          <Form.Select
            value={status}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="admin-filter-select"
          >
            <option value="All">{t('admin.allStatuses')}</option>
            {adminOrderStatuses.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </Form.Select>
        </div>

        {(updateState.error || deliverState.error) && (
          <ErrorMessage error={updateState.error || deliverState.error} />
        )}

        <div className="admin-table-wrap">
          <Table responsive borderless className="admin-table">
            <thead>
              <tr>
                <th>{t('admin.customer')}</th>
                <th>{t('admin.total')}</th>
                <th>{t('admin.placed')}</th>
                <th>{t('admin.paid')}</th>
                <th>{t('admin.status')}</th>
                <th>{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {data?.orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <strong>{order.user?.name || 'Guest customer'}</strong>
                    <div className="admin-muted-text">{order.user?.email}</div>
                  </td>
                  <td>{formatCurrency(order.totalPrice)}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>
                    {order.isPaid ? formatDate(order.paidAt) : t('admin.notPaid')}
                  </td>
                  <td>
                    <div className="admin-order-status-cell">
                      <AdminStatusBadge
                        status={getOrderStatus(order.status, order.isDelivered)}
                      />
                      <Form.Select
                        value={draftStatuses[order._id] || 'Pending'}
                        onChange={(event) =>
                          setDraftStatuses((current) => ({
                            ...current,
                            [order._id]: event.target.value as OrderStatus,
                          }))
                        }
                      >
                        {adminOrderStatuses.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </Form.Select>
                    </div>
                  </td>
                  <td>
                    <div className="admin-action-row">
                      <Link
                        to={`/admin/orders/${order._id}`}
                        className="admin-secondary-link"
                      >
                        {t('admin.details')}
                      </Link>
                      <Button
                        type="button"
                        variant="dark"
                        onClick={() => saveStatus(order._id)}
                        disabled={updateState.isLoading}
                      >
                        {t('admin.update')}
                      </Button>
                      {!order.isDelivered && (
                        <Button
                          type="button"
                          variant="outline-success"
                          onClick={() => deliverOrder(order._id)}
                          disabled={deliverState.isLoading}
                        >
                          {t('admin.deliver')}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        <AdminPagination
          page={data?.page || 1}
          pages={data?.pages || 1}
          getPageHref={(pageNumber) =>
            `/admin/orders?page=${pageNumber}${
              status !== 'All' ? `&status=${encodeURIComponent(status)}` : ''
            }`
          }
        />
      </section>
    </>
  );
};

export default AdminOrdersPage;
