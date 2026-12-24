// Creates an error that the error handler turns into a response
function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function requireFields(body, fields) {
  const missing = fields.filter((f) => body[f] === undefined || String(body[f]).trim() === '');
  if (missing.length > 0) throw httpError(400, `Missing fields: ${missing.join(', ')}`);
}

// Accepts only real dates in YYYY-MM-DD format
function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !isNaN(date) && date.toISOString().startsWith(value);
}

function checkDates(checkIn, checkOut) {
  if (!isValidDate(checkIn) || !isValidDate(checkOut)) {
    throw httpError(400, 'Dates must be valid and in YYYY-MM-DD format');
  }
  if (checkOut <= checkIn) throw httpError(400, 'Check-out must be after check-in');
}

function countNights(checkIn, checkOut) {
  return (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24);
}

// True if the room has a booking (not cancelled) that clashes with these dates
function isBooked(bookings, roomId, checkIn, checkOut) {
  return bookings.some((b) =>
    b.roomId === roomId &&
    b.status !== 'cancelled' &&
    checkIn < b.checkOutDate &&
    checkOut > b.checkInDate
  );
}

function findById(list, key, id, name) {
  const item = list.find((x) => x[key] === Number(id));
  if (!item) throw httpError(404, `${name} not found`);
  return item;
}

module.exports = { httpError, requireFields, checkDates, countNights, isBooked, findById };
