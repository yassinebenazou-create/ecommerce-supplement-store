import React from 'react';
import { Button, Col, Form, ListGroup, Row } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import Meta from '../components/Meta';
import { useToast } from '../components/ToastProvider';
import AdminStatusBadge from '../features/admin/AdminStatusBadge';
import { useI18n } from '../i18n/I18nProvider';
import { normalizeImageUrl } from '../services/image';
import {
  adminOrderStatuses,
  formatCurrency,
  formatDate,
  getOrderStatus,
} from '../features/admin/adminUtils';
import {
  OrderStatus,
  useMarkOrderDeliveredMutation,
  useOrderDetailsQuery,
  useUpdateOrderStatusMutation,
} from '../features/order/orderApiSlice';

const AdminOrderDetailsPage = () => {
  const params = useParams();
  const { showToast } = useToast();
  const { t } = useI18n();
  const orderId = params.id || '';
  const { data, isLoading, isError, error, refetch } = useOrderDetailsQuery(
    orderId,
    { skip: !orderId }
  );
  const [updateOrderStatus, updateState] = useUpdateOrderStatusMutation();
  const [markOrderDelivered, deliverState] = useMarkOrderDeliveredMutation();

  const currentStatus = getOrderStatus(data?.status, data?.isDelivered);

  const changeStatus = async (status: OrderStatus) => {
    try {
      await updateOrderStatus({ orderId, status }).unwrap();
      showToast({
        title: 'Order updated',
        message: `Order status changed to ${status}.`,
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

  const deliverOrder = async () => {
    try {
      await markOrderDelivered(orderId).unwrap();
      showToast({
        title: 'Order delivered',
        message: 'The order was marked as delivered.',
      });
      refetch();
    } catch (requestError) {
      console.error(requestError);
      showToast({
        title: 'Delivery failed',
        message: 'The delivery update could not be saved.',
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
      <Meta title="aloev-yassine Admin Order Details" />

      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">{t('admin.orderDetails')}</p>
            <h2>{data?._id}</h2>
          </div>
          <Link to="/admin/orders" className="admin-secondary-link">
            {t('admin.backToOrders')}
          </Link>
        </div>

        {(updateState.error || deliverState.error) && (
          <ErrorMessage error={updateState.error || deliverState.error} />
        )}

        <Row>
          <Col lg={8}>
            <div className="admin-grid admin-grid-2">
              <article className="admin-form-card">
                <h3>{t('admin.customer')}</h3>
                <p>{data?.user.name}</p>
                <p>{data?.user.email}</p>
                <p>
                  {data?.shippingAddress.address}, {data?.shippingAddress.city},{' '}
                  {data?.shippingAddress.postalCode},{' '}
                  {data?.shippingAddress.country}
                </p>
              </article>

              <article className="admin-form-card">
                <h3>{t('admin.paymentFulfillment')}</h3>
                <p>{t('admin.paymentMethod')}: {data?.paymentMethod}</p>
                <p>
                  {t('admin.paid')}: {data?.isPaid ? formatDate(data?.paidAt) : t('admin.no')}
                </p>
                <p>
                  {t('admin.delivered')}: {data?.isDelivered ? formatDate(data?.deliveredAt) : t('admin.no')}
                </p>
                <AdminStatusBadge status={currentStatus} />
              </article>
            </div>

            <article className="admin-form-card mt-4">
              <h3 className="mb-3">{t('admin.orderItems')}</h3>
              <ListGroup variant="flush">
                {data?.orderItems.map((item) => (
                  <ListGroup.Item
                    key={item._id}
                    className="px-0 admin-order-item"
                  >
                    <img
                      src={normalizeImageUrl(item.image)}
                      alt={item.name}
                    />
                    <div>
                      <strong>{item.name}</strong>
                      <span>Qty: {item.qty}</span>
                    </div>
                    <strong>{formatCurrency(Number(item.price) * item.qty)}</strong>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </article>
          </Col>

          <Col lg={4}>
            <article className="admin-form-card">
              <h3>{t('admin.manageStatus')}</h3>
              <Form.Group className="mb-3">
                <Form.Label>{t('admin.changeOrderStatus')}</Form.Label>
                <Form.Select
                  value={currentStatus}
                  onChange={(event) =>
                    changeStatus(event.target.value as OrderStatus)
                  }
                >
                  {adminOrderStatuses.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>

              {!data?.isDelivered && (
                <Button
                  type="button"
                  variant="outline-success"
                  className="w-100 mb-4"
                  onClick={deliverOrder}
                >
                  {t('admin.markAsDelivered')}
                </Button>
              )}

              <div className="admin-summary-list">
                <div>
                  <span>{t('admin.items')}</span>
                  <strong>
                    {formatCurrency(
                      data?.orderItems.reduce(
                        (sum, item) => sum + Number(item.price) * item.qty,
                        0
                      ) || 0
                    )}
                  </strong>
                </div>
                <div>
                  <span>{t('admin.shipping')}</span>
                  <strong>{formatCurrency(data?.shippingPrice || 0)}</strong>
                </div>
                <div>
                  <span>{t('admin.tax')}</span>
                  <strong>{formatCurrency(data?.taxPrice || 0)}</strong>
                </div>
                <div>
                  <span>{t('admin.total')}</span>
                  <strong>{formatCurrency(data?.totalPrice || 0)}</strong>
                </div>
              </div>
            </article>
          </Col>
        </Row>
      </section>
    </>
  );
};

export default AdminOrderDetailsPage;
