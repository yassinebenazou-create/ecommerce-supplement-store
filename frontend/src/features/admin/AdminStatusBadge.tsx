import React from 'react';

type Props = {
  status: string;
};

const statusClassMap: Record<string, string> = {
  Pending: 'admin-status-pending',
  Processing: 'admin-status-processing',
  Shipped: 'admin-status-shipped',
  Delivered: 'admin-status-delivered',
  Cancelled: 'admin-status-cancelled',
};

const AdminStatusBadge = ({ status }: Props) => {
  return (
    <span
      className={`admin-status-badge ${
        statusClassMap[status] || 'admin-status-pending'
      }`}
    >
      {status}
    </span>
  );
};

export default AdminStatusBadge;
