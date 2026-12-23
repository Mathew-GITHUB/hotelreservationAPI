# Hotel Room Booking and Reservation API

A four-member Node.js and Express team project for managing hotel guests, rooms, reservations, payments, and guest service requests. This repository currently documents the project requirements and delivery plan; the API implementation and Postman collection are pending.

## Technology stack

- Node.js, Express.js, JavaScript, and CommonJS (`require` / `module.exports`)
- JSON files for persistent storage
- `async`/`await` for file operations
- Postman for API testing
- Git and GitHub for collaboration

## Planned setup

1. Initialize the Node.js project with `npm init -y`.
2. Install Express and Nodemon.
3. Create `server.js`, `app.js`, the shared `utils/fileHandler.js` and `utils/generateId.js`, and the entity modules described in [the team development plan](docs/TEAM_DEVELOPMENT_PLAN.md).
4. Create `data/guests.json`, `data/rooms.json`, `data/bookings.json`, `data/payments.json`, and `data/serviceRequests.json`, each initialized to `[]`.
5. Configure the app and start the server after implementation.

## Planned API endpoints

| Area | Method | Endpoint | Purpose |
| --- | --- | --- | --- |
| Guests | POST | `/api/guests` | Register a guest |
| Guests | GET | `/api/guests` | List guests |
| Guests | GET | `/api/guests/:id` | Get a guest |
| Rooms | POST | `/api/rooms` | Add a room |
| Rooms | GET | `/api/rooms` | List rooms |
| Rooms | GET | `/api/rooms/available?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD` | Search available rooms |
| Bookings | POST | `/api/bookings` | Create a booking |
| Bookings | GET | `/api/bookings` | List/filter bookings |
| Bookings | GET | `/api/bookings/:id` | Get a booking |
| Bookings | PATCH | `/api/bookings/:id/cancel` | Cancel a booking |
| Payments | POST | `/api/payments` | Record a simulated payment |
| Payments | GET | `/api/payments/booking/:bookingId` | List payments for a booking |
| Service requests | POST | `/api/service-requests` | Create a service request |
| Service requests | GET | `/api/service-requests/booking/:bookingId` | List requests for a booking |
| Service requests | PATCH | `/api/service-requests/:id` | Update request status |

## Business rules requiring team agreement

- Booking dates use a checkout-exclusive overlap rule; only `CONFIRMED` bookings block room availability.
- Confirm whether booking date filters mean check-in date or any stay overlapping the requested date.
- Confirm with Member 2 whether payments are full-balance only or may be partial; prevent duplicate full payments and never accept more than the outstanding amount.
- Payments and service requests must reference existing bookings; cancelled bookings cannot be paid, and service-request eligibility must be agreed by the team.

## Team responsibilities

- **Member 1:** project setup, shared JSON utilities, guest APIs, room APIs, and room availability.
- **Member 2:** booking creation, date validation, overlap prevention, cost calculation, retrieval, filtering, and cancellation.
- **Member 3:** simulated payment validation, recording, retrieval, and payment event.
- **Member 4:** service-request APIs, shared Postman collection, integration testing, and documentation.

See [docs/TEAM_DEVELOPMENT_PLAN.md](docs/TEAM_DEVELOPMENT_PLAN.md) for detailed requirements, data formats, coordination points, workflow, schedule, and submission checklist.
