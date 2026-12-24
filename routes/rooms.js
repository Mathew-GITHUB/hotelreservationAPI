const router = require('express').Router();
const { readData, writeData, nextId } = require('../utils/db');
const { httpError, requireFields, checkDates, countNights, isBooked, findById } = require('../utils/validate');

const TYPES = ['single', 'double', 'deluxe', 'suite'];
const STATUSES = ['available', 'maintenance'];

function checkRoom(room) {
  if (!TYPES.includes(room.roomType)) throw httpError(400, `roomType must be one of: ${TYPES.join(', ')}`);
  if (typeof room.pricePerNight !== 'number' || room.pricePerNight <= 0) {
    throw httpError(400, 'pricePerNight must be a number greater than 0');
  }
  if (!STATUSES.includes(room.status)) throw httpError(400, `status must be one of: ${STATUSES.join(', ')}`);
}

router.post('/', async (req, res) => {
  const body = req.body || {};
  requireFields(body, ['roomNumber', 'roomType', 'pricePerNight']);

  const rooms = await readData('rooms');
  const roomNumber = String(body.roomNumber).trim();
  if (rooms.some((r) => r.roomNumber === roomNumber)) throw httpError(409, 'Room number already exists');

  const room = {
    roomId: nextId(rooms, 'roomId'),
    roomNumber,
    roomType: body.roomType,
    pricePerNight: body.pricePerNight,
    status: body.status || 'available'
  };
  checkRoom(room);
  rooms.push(room);
  await writeData('rooms', rooms);
  res.status(201).json(room);
});

router.get('/', async (req, res) => {
  res.json(await readData('rooms'));
});

// Must stay above '/:id', otherwise "available" is treated as an id
router.get('/available', async (req, res) => {
  const { checkIn, checkOut, roomType } = req.query;
  checkDates(checkIn, checkOut);

  const rooms = await readData('rooms');
  const bookings = await readData('bookings');
  const nights = countNights(checkIn, checkOut);

  const available = rooms
    .filter((r) => r.status === 'available')
    .filter((r) => !roomType || r.roomType === roomType)
    .filter((r) => !isBooked(bookings, r.roomId, checkIn, checkOut))
    .map((r) => ({ ...r, nights, totalCost: nights * r.pricePerNight }));

  res.json(available);
});

router.get('/:id', async (req, res) => {
  const rooms = await readData('rooms');
  res.json(findById(rooms, 'roomId', req.params.id, 'Room'));
});

router.patch('/:id', async (req, res) => {
  const rooms = await readData('rooms');
  const room = findById(rooms, 'roomId', req.params.id, 'Room');
  const { roomType, pricePerNight, status } = req.body || {};

  if (roomType !== undefined) room.roomType = roomType;
  if (pricePerNight !== undefined) room.pricePerNight = pricePerNight;
  if (status !== undefined) room.status = status;
  checkRoom(room);

  await writeData('rooms', rooms);
  res.json(room);
});

module.exports = router;
