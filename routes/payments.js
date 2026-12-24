const router = require('express').Router();
const events = require('../utils/events');
const { readData, writeData, nextId } = require('../utils/db');
const { httpError, requireFields, findById } = require('../utils/validate');

const METHODS = ['cash', 'card', 'upi'];

router.post('/', async (req, res) => {
  const body = req.body || {};
  requireFields(body, ['bookingId', 'amount', 'method']);
  if (typeof body.amount !== 'number' || body.amount < 0) {
    throw httpError(400, 'amount must be a number, 0 or more');
  }
  if (!METHODS.includes(body.method)) throw httpError(400, `method must be one of: ${METHODS.join(', ')}`);

  const booking = findById(await readData('bookings'), 'bookingId', body.bookingId, 'Booking');
  if (booking.status === 'cancelled') throw httpError(409, 'Cannot pay for a cancelled booking');

  const payments = await readData('payments');
  const payment = {
    paymentId: nextId(payments, 'paymentId'),
    bookingId: booking.bookingId,
    amount: body.amount,
    method: body.method,
    status: 'paid' // simulated payment
  };
  payments.push(payment);
  await writeData('payments', payments);
  events.emit('paymentRecorded', payment);
  res.status(201).json(payment);
});

router.get('/booking/:bookingId', async (req, res) => {
  const booking = findById(await readData('bookings'), 'bookingId', req.params.bookingId, 'Booking');
  const payments = await readData('payments');
  res.json(payments.filter((p) => p.bookingId === booking.bookingId));
});

module.exports = router;
