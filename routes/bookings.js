const router = require('express').Router();
const events = require('../utils/events');
const { readData, writeData, nextId } = require('../utils/db');
const { httpError, requireFields, checkDates, countNights, isBooked, findById } = require('../utils/validate');

router.post('/', async (req, res) => {
  const body = req.body || {};
  requireFields(body, ['guestId', 'roomId', 'checkInDate', 'checkOutDate']);
  const { checkInDate, checkOutDate } = body;
  checkDates(checkInDate, checkOutDate);

  const guest = findById(await readData('guests'), 'guestId', body.guestId, 'Guest');
  const room = findById(await readData('rooms'), 'roomId', body.roomId, 'Room');
  if (room.status !== 'available') throw httpError(409, 'Room is under maintenance');

  const bookings = await readData('bookings');
  if (isBooked(bookings, room.roomId, checkInDate, checkOutDate)) {
    throw httpError(409, 'Room is already booked for these dates');
  }

  const nights = countNights(checkInDate, checkOutDate);
  const booking = {
    bookingId: nextId(bookings, 'bookingId'),
    guestId: guest.guestId,
    roomId: room.roomId,
    checkInDate,
    checkOutDate,
    nights,
    totalCost: nights * room.pricePerNight, // always calculated by the server
    status: 'confirmed'
  };
  bookings.push(booking);
  await writeData('bookings', bookings);
  events.emit('bookingCreated', booking);
  res.status(201).json(booking);
});

// Filters: ?status=confirmed &date=2027-01-11 &guestId=1
router.get('/', async (req, res) => {
  const { status, date, guestId } = req.query;
  let bookings = await readData('bookings');

  if (status) bookings = bookings.filter((b) => b.status === status);
  if (date) bookings = bookings.filter((b) => b.checkInDate <= date && date < b.checkOutDate);
  if (guestId) bookings = bookings.filter((b) => b.guestId === Number(guestId));

  res.json(bookings);
});

router.get('/:id', async (req, res) => {
  const bookings = await readData('bookings');
  res.json(findById(bookings, 'bookingId', req.params.id, 'Booking'));
});

router.patch('/:id/cancel', async (req, res) => {
  const bookings = await readData('bookings');
  const booking = findById(bookings, 'bookingId', req.params.id, 'Booking');
  if (booking.status === 'cancelled') throw httpError(409, 'Booking is already cancelled');

  booking.status = 'cancelled';
  await writeData('bookings', bookings);
  events.emit('bookingCancelled', booking);
  res.json(booking);
});

module.exports = router;
