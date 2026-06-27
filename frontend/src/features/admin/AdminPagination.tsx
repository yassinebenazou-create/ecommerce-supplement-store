import React from 'react';
import { Link } from 'react-router-dom';

type Props = {
  page: number;
  pages: number;
  getPageHref: (pageNumber: number) => string;
};

const AdminPagination = ({ page, pages, getPageHref }: Props) => {
  if (pages <= 1) {
    return null;
  }

  return (
    <div className="admin-pagination">
      {Array.from({ length: pages }, (_, index) => index + 1).map((pageNo) => (
        <Link
          key={pageNo}
          to={getPageHref(pageNo)}
          className={`admin-page-pill ${pageNo === page ? 'active' : ''}`}
        >
          {pageNo}
        </Link>
      ))}
    </div>
  );
};

export default AdminPagination;
