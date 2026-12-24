const router = require('express').Router();
const { readData, writeData, nextId } = require('../utils/db');
const { httpError, requireFields, findById } = require('../utils/validate');

router.post('/', async (req, res) => {
  const body = req.body || {};
  requireFields(body, ['name', 'email', 'phone']);

  const guests = await readData('guests');
  const email = String(body.email).trim().toLowerCase();
  if (!email.includes('@')) throw httpError(400, 'Invalid email');
  if (guests.some((g) => g.email === email)) throw httpError(409, 'Email already registered');

  const guest = { guestId: nextId(guests, 'guestId'), name: body.name, email, phone: body.phone };
  guests.push(guest);
  await writeData('guests', guests);
  res.status(201).json(guest);
});

router.get('/', async (req, res) => {
  res.json(await readData('guests'));
});

router.get('/:id', async (req, res) => {
  const guests = await readData('guests');
  res.json(findById(guests, 'guestId', req.params.id, 'Guest'));
});

module.exports = router;
