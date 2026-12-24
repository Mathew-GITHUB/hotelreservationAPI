const express = require('express');
const logger = require('./middleware/logger');
const oneAtATime = require('./middleware/oneAtATime');
const errorHandler = require('./middleware/errorHandler');
require('./utils/events'); // registers the event listeners

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(logger);
app.use(oneAtATime);

app.get('/', (req, res) => {
  res.json({ message: 'Hotel Reservation API is running' });
});
app.use('/api/guests', require('./routes/guests'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/service-requests', require('./routes/serviceRequests'));

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
