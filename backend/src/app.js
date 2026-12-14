// Express application is separated from server startup to make testing easier.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const db = require('./db');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '32kb' }));

app.get('/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (_error) {
    res.status(503).json({ status: 'degraded', database: 'unavailable' });
  }
});

// Return only active products; values are stored as integer cents to avoid float errors.
app.get('/api/products', async (_req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, description, price_cents, category, image_url FROM products WHERE active = TRUE ORDER BY id'
    );
    res.json(rows);
  } catch (error) { next(error); }
});

// Create an order using server-side prices, not prices sent by the browser.
app.post('/api/orders', async (req, res, next) => {
  const { customerName, email, phone, address, items } = req.body || {};
  if (!customerName || !email || !phone || !address || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Please provide customer details and at least one cart item.' });
  }
  if (customerName.length > 120 || email.length > 190 || phone.length > 40 || address.length > 500) {
    return res.status(400).json({ error: 'One or more fields are too long.' });
  }

  let connection;
  try {
    // A transaction ensures order and order items are committed together.
    connection = await db.getConnection();
    await connection.beginTransaction();
    const ids = [...new Set(items.map(item => Number(item.productId)))];
    if (ids.some(id => !Number.isInteger(id) || id <= 0)) {
      await connection.rollback();
      return res.status(400).json({ error: 'Invalid product in cart.' });
    }
    const [products] = await connection.query(
      `SELECT id, name, price_cents FROM products WHERE active = TRUE AND id IN (${ids.map(() => '?').join(',')})`, ids
    );
    const byId = new Map(products.map(product => [product.id, product]));
    let total = 0;
    const lines = [];
    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);
      const product = byId.get(productId);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        await connection.rollback();
        return res.status(400).json({ error: 'Cart contains an invalid product or quantity.' });
      }
      const lineTotal = product.price_cents * quantity;
      total += lineTotal;
      lines.push([product.id, product.name, quantity, product.price_cents, lineTotal]);
    }
    if (total > 2000000000) {
      await connection.rollback();
      return res.status(400).json({ error: 'Order total is too large.' });
    }
    const [order] = await connection.query(
      'INSERT INTO orders (customer_name, customer_email, customer_phone, delivery_address, total_cents) VALUES (?, ?, ?, ?, ?)',
      [customerName.trim(), email.trim(), phone.trim(), address.trim(), total]
    );
    for (const line of lines) {
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price_cents, line_total_cents) VALUES (?, ?, ?, ?, ?, ?)',
        [order.insertId, ...line]
      );
    }
    await connection.commit();
    res.status(201).json({ orderId: order.insertId, totalCents: total, paymentStatus: 'pending' });
  } catch (error) {
    if (connection) await connection.rollback();
    next(error);
  } finally {
    if (connection) connection.release();
  }
});

// Fetch one order and its items by order number for the receipt screen.
app.get('/api/orders/:id', async (req, res, next) => {
  try {
    const [orders] = await db.query(
      'SELECT id, customer_name, customer_email, total_cents, payment_status, created_at FROM orders WHERE id = ?',
      [Number(req.params.id)]
    );
    if (!orders.length) return res.status(404).json({ error: 'Order not found.' });
    const [items] = await db.query(
      'SELECT product_name, quantity, unit_price_cents, line_total_cents FROM order_items WHERE order_id = ?',
      [orders[0].id]
    );
    res.json({ ...orders[0], items });
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  // Avoid leaking SQL details or secrets in API responses.
  console.error(error);
  res.status(500).json({ error: 'Unexpected server error.' });
});

module.exports = app;
