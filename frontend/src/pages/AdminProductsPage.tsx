import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Form, Table } from 'react-bootstrap';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import Meta from '../components/Meta';
import { useToast } from '../components/ToastProvider';
import AdminPagination from '../features/admin/AdminPagination';
import { formatCurrency } from '../features/admin/adminUtils';
import { useI18n } from '../i18n/I18nProvider';
import { normalizeImageUrl } from '../services/image';
import {
  useDeleteProductMutation,
  useFetchProductListQuery,
} from '../features/product/productApiSlice';

const AdminProductsPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') || 1);
  const keyword = searchParams.get('keyword') || '';
  const [searchValue, setSearchValue] = useState(keyword);

  const { data, isLoading, isError, error, refetch } = useFetchProductListQuery(
    {
      page,
      keyword,
      pageSize: 8,
    }
  );
  const [deleteProduct, { isLoading: isDeleting, error: deleteError }] =
    useDeleteProductMutation();

  const updateSearchParams = (nextPage: number, nextKeyword = keyword) => {
    const params = new URLSearchParams();
    params.set('page', String(nextPage));
    if (nextKeyword) {
      params.set('keyword', nextKeyword);
    }
    setSearchParams(params);
  };

  const onSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateSearchParams(1, searchValue.trim());
  };

  const deleteHandler = async (productId: string, productName: string) => {
    if (!window.confirm(`Delete ${productName}?`)) {
      return;
    }

    try {
      await deleteProduct(productId).unwrap();
      showToast({
        title: 'Product removed',
        message: `${productName} was deleted successfully.`,
      });
      refetch();
    } catch (requestError) {
      console.error(requestError);
      showToast({
        title: 'Delete failed',
        message: 'The product could not be deleted.',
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
      <Meta title="aloev-yassine Admin Products" />

      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">{t('admin.catalog')}</p>
            <h2>{t('admin.productsManagement')}</h2>
          </div>
          <div className="admin-toolbar">
            <Form onSubmit={onSearchSubmit} className="admin-search-form">
              <Form.Control
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder={t('admin.searchCatalog')}
              />
            </Form>
            <Link to="/admin/products/new" className="admin-primary-link">
              {t('admin.addProduct')}
            </Link>
          </div>
        </div>

        {deleteError && <ErrorMessage error={deleteError} />}

        <div className="admin-table-wrap">
          <Table responsive borderless className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>{t('admin.category')}</th>
                <th>{t('admin.price')}</th>
                <th>{t('admin.stock')}</th>
                <th>{t('admin.updated')}</th>
                <th>{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {data?.products.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div className="admin-table-product">
                      <img
                        src={normalizeImageUrl(product.image)}
                        alt={product.name}
                      />
                      <div>
                        <strong>{product.name}</strong>
                        <span>{product.brand}</span>
                      </div>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>{product.countInStock}</td>
                  <td>{new Date(product.updatedAt).toLocaleDateString()}</td>
                  <td>
                    <div className="admin-action-row">
                      <Button
                        type="button"
                        variant="dark"
                        onClick={() =>
                          navigate(`/admin/products/${product._id}/edit`)
                        }
                      >
                        {t('admin.edit')}
                      </Button>
                      <Button
                        type="button"
                        variant="outline-danger"
                        onClick={() => deleteHandler(product._id, product.name)}
                        disabled={isDeleting}
                      >
                        {t('admin.delete')}
                      </Button>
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
            `/admin/products?page=${pageNumber}${
              keyword ? `&keyword=${encodeURIComponent(keyword)}` : ''
            }`
          }
        />
      </section>
    </>
  );
};

export default AdminProductsPage;
