import React, { useState } from 'react';
import { Button, Form, Table } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import Meta from '../components/Meta';
import { useToast } from '../components/ToastProvider';
import AdminPagination from '../features/admin/AdminPagination';
import { formatDate } from '../features/admin/adminUtils';
import { useI18n } from '../i18n/I18nProvider';
import {
  useDeleteUserByIdMutation,
  useUpdateUserByIdMutation,
  useUserListQuery,
} from '../features/user/userApiSlice';

const AdminUsersPage = () => {
  const { showToast } = useToast();
  const { t } = useI18n();
  const currentUser = useAppSelector((state) => state.auth.user);
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') || 1);
  const keyword = searchParams.get('keyword') || '';
  const [searchValue, setSearchValue] = useState(keyword);

  const { data, isLoading, isError, error, refetch } = useUserListQuery({
    page,
    keyword,
    pageSize: 10,
  });
  const [deleteUserById, deleteState] = useDeleteUserByIdMutation();
  const [updateUserById, updateState] = useUpdateUserByIdMutation();

  const searchSubmitHandler = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set('page', '1');
    if (searchValue.trim()) {
      params.set('keyword', searchValue.trim());
    }
    setSearchParams(params);
  };

  const toggleAdmin = async (
    userId: string,
    name: string,
    email: string,
    isAdmin: boolean
  ) => {
    try {
      await updateUserById({
        userId,
        name,
        email,
        isAdmin: !isAdmin,
      }).unwrap();
      showToast({
        title: 'User updated',
        message: `${name} is now ${!isAdmin ? 'an admin' : 'a customer'}.`,
      });
      refetch();
    } catch (requestError) {
      console.error(requestError);
      showToast({
        title: 'Update failed',
        message: 'The user role could not be updated.',
        variant: 'danger',
      });
    }
  };

  const deleteHandler = async (userId: string, userName: string) => {
    if (!window.confirm(`Delete ${userName}?`)) {
      return;
    }

    try {
      await deleteUserById(userId).unwrap();
      showToast({
        title: 'User removed',
        message: `${userName} was deleted successfully.`,
      });
      refetch();
    } catch (requestError) {
      console.error(requestError);
      showToast({
        title: 'Delete failed',
        message: 'The user could not be deleted.',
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
      <Meta title="aloev-yassine Admin Users" />

      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">{t('admin.customersLabel')}</p>
            <h2>{t('admin.usersManagement')}</h2>
          </div>
          <Form onSubmit={searchSubmitHandler} className="admin-search-form">
            <Form.Control
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder={t('admin.searchUsers')}
            />
          </Form>
        </div>

        {(deleteState.error || updateState.error) && (
          <ErrorMessage error={deleteState.error || updateState.error} />
        )}

        <div className="admin-table-wrap">
          <Table responsive borderless className="admin-table">
            <thead>
              <tr>
                <th>{t('admin.user')}</th>
                <th>{t('admin.role')}</th>
                <th>{t('admin.joined')}</th>
                <th>{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {data?.users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <strong>{user.name}</strong>
                    <div className="admin-muted-text">{user.email}</div>
                  </td>
                  <td>
                    <span className="admin-stock-chip">
                      {user.isAdmin
                        ? t('admin.adminRole')
                        : t('admin.customerRole')}
                    </span>
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    <div className="admin-action-row">
                      <Button
                        type="button"
                        variant="dark"
                        onClick={() =>
                          toggleAdmin(
                            user._id,
                            user.name,
                            user.email,
                            user.isAdmin
                          )
                        }
                        disabled={updateState.isLoading}
                      >
                        {user.isAdmin
                          ? t('admin.removeAdmin')
                          : t('admin.makeAdmin')}
                      </Button>
                      <Button
                        type="button"
                        variant="outline-danger"
                        onClick={() => deleteHandler(user._id, user.name)}
                        disabled={
                          deleteState.isLoading || currentUser?._id === user._id
                        }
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
            `/admin/users?page=${pageNumber}${
              keyword ? `&keyword=${encodeURIComponent(keyword)}` : ''
            }`
          }
        />
      </section>
    </>
  );
};

export default AdminUsersPage;
