const EventEmitter = require('events');
const events = new EventEmitter();

events.on('bookingCreated', (b) => console.log(`EVENT bookingCreated: booking ${b.bookingId}`));
events.on('bookingCancelled', (b) => console.log(`EVENT bookingCancelled: booking ${b.bookingId}`));
events.on('paymentRecorded', (p) => console.log(`EVENT paymentRecorded: payment ${p.paymentId}`));
events.on('serviceRequestCreated', (s) => console.log(`EVENT serviceRequestCreated: request ${s.requestId}`));

module.exports = events;
