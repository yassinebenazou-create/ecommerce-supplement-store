const axios = require('axios');

const normalizeWhatsAppPhone = (phoneNumber) => {
  const digits = String(phoneNumber || '').replace(/\D/g, '');

  if (!digits) {
    return '';
  }

  if (digits.startsWith('0')) {
    return `212${digits.slice(1)}`;
  }

  return digits;
};

const formatOrderMessage = (order, customer) => {
  const shipping = order.shippingAddress || {};
  const items = (order.orderItems || [])
    .map((item) => `- ${item.qty} x ${item.name} ($${item.price})`)
    .join('\n');

  const message = [
    'New order on aloev-yassine',
    '',
    `Order ID: ${order._id}`,
    `Customer: ${customer?.name || 'Unknown customer'}`,
    `Email: ${customer?.email || 'No email'}`,
    `Total: $${Number(order.totalPrice || 0).toFixed(2)}`,
    `Payment: ${order.paymentMethod}`,
    `Status: ${order.status}`,
    '',
    'Shipping:',
    `${shipping.address || ''}`,
    `${shipping.city || ''} ${shipping.postalCode || ''}`,
    `${shipping.country || ''}`,
    '',
    'Items:',
    items || 'No items',
  ];

  return message.join('\n').slice(0, 3500);
};

const sendWhatsAppTextMessage = async (message) => {
  const enabled = process.env.WHATSAPP_NOTIFICATIONS_ENABLED === 'true';
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v20.0';
  const recipient = normalizeWhatsAppPhone(
    process.env.WHATSAPP_ADMIN_PHONE || '0702736293'
  );

  if (!enabled) {
    return { skipped: true, reason: 'WhatsApp notifications are disabled' };
  }

  if (!accessToken || !phoneNumberId || !recipient) {
    return {
      skipped: true,
      reason: 'WhatsApp notifications are missing configuration',
    };
  }

  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

  const { data } = await axios.post(
    url,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipient,
      type: 'text',
      text: {
        preview_url: false,
        body: message,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  return data;
};

const sendOrderWhatsAppNotification = async (order, customer) => {
  const message = formatOrderMessage(order, customer);
  return sendWhatsAppTextMessage(message);
};

module.exports = {
  sendOrderWhatsAppNotification,
};
