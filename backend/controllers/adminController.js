const asyncHandler = require('express-async-handler');
const Order = require('../models/orderModel');
const Product = require('../models/productModel');
const User = require('../models/userModel');

const getDashboardSummary = asyncHandler(async (req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    orderCount,
    userCount,
    productCount,
    paidSalesResult,
    recentOrders,
    lowStockProducts,
    salesSeries,
  ] = await Promise.all([
    Order.countDocuments({}),
    User.countDocuments({}),
    Product.countDocuments({}),
    Order.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: null, totalSales: { $sum: '$totalPrice' } } },
    ]),
    Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
    Product.find({ countInStock: { $lte: 10 } })
      .sort({ countInStock: 1, updatedAt: -1 })
      .limit(5),
    Order.aggregate([
      {
        $match: {
          isPaid: true,
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          totalSales: { $sum: '$totalPrice' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
  ]);

  const ordersByStatusRaw = await Order.aggregate([
    {
      $group: {
        _id: {
          $ifNull: [
            '$status',
            {
              $cond: [{ $eq: ['$isDelivered', true] }, 'Delivered', 'Pending'],
            },
          ],
        },
        count: { $sum: 1 },
      },
    },
  ]);

  const ordersByStatus = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
    .map((status) => ({
      status,
      count:
        ordersByStatusRaw.find((entry) => entry._id === status)?.count || 0,
    }));

  const totalSales = paidSalesResult[0]?.totalSales || 0;

  res.json({
    metrics: {
      totalSales,
      totalOrders: orderCount,
      totalUsers: userCount,
      totalProducts: productCount,
    },
    ordersByStatus,
    recentOrders,
    lowStockProducts,
    salesSeries: salesSeries.map((entry) => ({
      label: `${entry._id.year}-${String(entry._id.month).padStart(2, '0')}`,
      totalSales: entry.totalSales,
      orders: entry.orders,
    })),
  });
});

module.exports = {
  getDashboardSummary,
};
