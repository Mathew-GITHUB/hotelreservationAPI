const router = require('express').Router();
const events = require('../utils/events');
const { readData, writeData, nextId } = require('../utils/db');
const { httpError, requireFields, findById } = require('../utils/validate');

const STATUSES = ['pending', 'in-progress', 'completed'];

router.post('/', async (req, res) => {
  const body = req.body || {};
  requireFields(body, ['bookingId', 'serviceType', 'description']);

  const booking = findById(await readData('bookings'), 'bookingId', body.bookingId, 'Booking');
  if (booking.status === 'cancelled') throw httpError(409, 'Booking is cancelled');

  const requests = await readData('serviceRequests');
  const request = {
    requestId: nextId(requests, 'requestId'),
    bookingId: booking.bookingId,
    serviceType: body.serviceType,
    description: body.description,
    status: 'pending'
  };
  requests.push(request);
  await writeData('serviceRequests', requests);
  events.emit('serviceRequestCreated', request);
  res.status(201).json(request);
});

router.get('/booking/:bookingId', async (req, res) => {
  const booking = findById(await readData('bookings'), 'bookingId', req.params.bookingId, 'Booking');
  const requests = await readData('serviceRequests');
  res.json(requests.filter((r) => r.bookingId === booking.bookingId));
});

router.patch('/:id', async (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) throw httpError(400, `status must be one of: ${STATUSES.join(', ')}`);

  const requests = await readData('serviceRequests');
  const request = findById(requests, 'requestId', req.params.id, 'Service request');
  request.status = status;
  await writeData('serviceRequests', requests);
  res.json(request);
});

module.exports = router;
