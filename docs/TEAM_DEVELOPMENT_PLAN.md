# Team Development Plan

## 1. Project overview

Develop a REST API that allows hotel staff to register guests, manage rooms, check availability, create and cancel bookings, record simulated payments, and handle guest service requests.

### Technology stack

- Node.js and Express.js
- JavaScript with CommonJS (`require` and `module.exports`)
- JSON files for persistent storage
- Postman for API testing
- Git and GitHub for collaboration

### Entities

| Entity | Purpose |
| --- | --- |
| Guest | Stores guest details |
| Room | Stores hotel room details |
| Booking | Stores reservation details |
| Payment | Stores payment information |
| ServiceRequest | Stores guest service requests |

## 2. Team responsibility allocation

| Member | Responsibility |
| --- | --- |
| Member 1 | Guest and room management, project setup, and room availability |
| Member 2 | Booking management, date validation, and overlap rules |
| Member 3 | Payment validation and recording |
| Member 4 | Service requests, integration testing, Postman collection, and documentation |

## 3. Detailed responsibilities

### Member 1 — Guest and Room Management + Project Setup

#### Project setup

1. Create the `HotelReservationAPI` project.
2. Initialize Node.js with `npm init -y`.
3. Install Express and Nodemon.
4. Create `server.js` and `app.js`.
5. Create the shared project structure.
6. Create `data/guests.json`, `data/rooms.json`, `data/bookings.json`, `data/payments.json`, and `data/serviceRequests.json`, each containing `[]` initially.
7. Implement the shared `fs`/`path` JSON file-handling utility.
8. Push the initial project to GitHub and add the other three members as collaborators.

#### Guest entity and APIs

Attributes: `guestId`, `name`, `email`, and `phone`.

| Method | Endpoint | Behavior |
| --- | --- | --- |
| POST | `/api/guests` | Register a guest |
| GET | `/api/guests` | Retrieve all guests |
| GET | `/api/guests/:id` | Retrieve one guest |

`POST /api/guests` accepts `name`, `email`, and `phone`, for example:

```json
{
  "name": "Anu Thomas",
  "email": "anu@gmail.com",
  "phone": "9876543210"
}
```

Generate a unique guest ID; require every field; validate email and phone; reject duplicate email registrations; store the record in `guests.json`; and return the new guest. Listing guests returns an empty array when none exist. Lookup by ID returns 404 when no guest matches.

#### Room entity and APIs

Attributes: `roomId`, `roomNumber`, `roomType` (`Standard`, `Deluxe`, or `Suite`), `pricePerNight`, and `status` (`AVAILABLE` or `MAINTENANCE`).

| Method | Endpoint | Behavior |
| --- | --- | --- |
| POST | `/api/rooms` | Add a room |
| GET | `/api/rooms` | Retrieve all rooms |
| GET | `/api/rooms/available?checkIn=2026-12-25&checkOut=2026-12-28` | Search available rooms |

Room creation accepts room number, room type, and price; generates a unique ID; rejects duplicate room numbers; requires price greater than zero; sets status to `AVAILABLE`; persists to `rooms.json`; and returns the room. Listing returns all rooms.

Availability search validates both dates, reads rooms and bookings, excludes rooms under maintenance, and excludes rooms with conflicting active bookings. Coordinate booking status values and date-overlap logic with Member 2. Use the same checkout-exclusive overlap rule specified in the booking section.

**Files:** `server.js`, `app.js`, `routes/guestRoutes.js`, `routes/roomRoutes.js`, `controllers/guestController.js`, `controllers/roomController.js`, `models/guestModel.js`, `models/roomModel.js`, `utils/fileHandler.js`, and `utils/generateId.js`.

**Submission:** working server, guest APIs, room APIs, room availability, JSON storage, and Postman tests.

### Member 2 — Booking Management

Attributes: `bookingId`, `guestId`, `roomId`, `checkInDate`, `checkOutDate`, and `status` (`CONFIRMED` or `CANCELLED`). `numberOfNights` and `totalAmount` may also be stored as calculated values.

| Method | Endpoint | Behavior |
| --- | --- | --- |
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings` | Retrieve all bookings; support optional filters |
| GET | `/api/bookings/:id` | Retrieve one booking |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking |

#### Create booking

Example request:

```json
{
  "guestId": "G001",
  "roomId": "R001",
  "checkInDate": "2026-12-25",
  "checkOutDate": "2026-12-28"
}
```

Perform the checks and operations in this order:

1. Require guest ID and room ID.
2. Verify the guest exists in `guests.json` and the room exists in `rooms.json`.
3. Reject rooms under maintenance.
4. Validate check-in and check-out dates and require checkout after check-in.
5. Reject an overlapping active booking for the room.
6. Calculate nights and total cost from the stored room price; never accept a user-supplied total.
7. Generate a unique booking ID and set status to `CONFIRMED`.
8. Save to `bookings.json`, emit `bookingCreated`, and return the booking.

Use the following overlap condition; checkout is exclusive, so a new stay may begin on the previous booking's checkout date:

```js
const overlapping = bookings.find(booking =>
  booking.roomId === roomId &&
  booking.status === "CONFIRMED" &&
  new Date(booking.checkInDate) < new Date(newCheckOut) &&
  new Date(booking.checkOutDate) > new Date(newCheckIn)
);
```

Return `409 Conflict` if an overlap exists. Example: Dec 25–28 conflicts with Dec 27–30, but not with Dec 28–30.

Calculate nights using the date difference divided by `1000 * 60 * 60 * 24` and calculate `totalAmount = nights * room.pricePerNight`. For example, three nights at ₹2,500 per night cost ₹7,500.

#### Retrieval, filters, and cancellation

- List bookings from `bookings.json`; support `?status=CONFIRMED` and `?date=2026-12-25`.
- **Decision to confirm:** define whether `date` means check-in date or any stay overlapping that date, then document the choice.
- Lookup by ID returns 404 if missing.
- Cancellation verifies the booking exists and is not already cancelled, changes status to `CANCELLED`, saves the file, emits `bookingCancelled`, and returns the updated booking. A cancelled booking no longer blocks availability for those dates unless another confirmed booking overlaps.

**Files:** `routes/bookingRoutes.js`, `controllers/bookingController.js`, `models/bookingModel.js`, and `utils/dateUtils.js`.

**Coordination:** work with Member 1 on guest/room data and availability; provide amount, ID, and status semantics to Member 3; coordinate tests with Member 4.

**Submission:** booking creation, overlap prevention, date validation, cost calculation, retrieval, cancellation, filters, and Postman failure-case tests.

### Member 3 — Payment Management

Payment attributes: `paymentId`, `bookingId`, `amount`, `method` (`UPI`, `CARD`, or `CASH`), and `status` (`SUCCESS`, `FAILED`, or `PENDING`). This is a simulated payment system; no bank or payment gateway is integrated.

| Method | Endpoint | Behavior |
| --- | --- | --- |
| POST | `/api/payments` | Record a payment |
| GET | `/api/payments/booking/:bookingId` | Retrieve payments for a booking |

Example request:

```json
{
  "bookingId": "B001",
  "amount": 7500,
  "method": "UPI"
}
```

For recording, require a booking ID; verify the booking exists and is not cancelled; validate amount and method; ensure amount is nonnegative; compare it with the server-calculated booking cost/outstanding amount; generate a unique payment ID; simulate processing; assign a status; persist in `payments.json`; emit `paymentRecorded` after successful recording; and return payment details. A simple project may simulate successful processing without connecting to a gateway.

**Business decision to confirm with Member 2:** decide whether partial payments are allowed. If not, require the full outstanding amount and prevent duplicate full payments. If they are allowed, track partial amounts and prevent payments exceeding the outstanding balance. Document the agreed rule before release.

Retrieval verifies the booking exists, reads `payments.json`, and returns all matching payments, for example:

```json
{
  "success": true,
  "payments": [
    {
      "paymentId": "P001",
      "bookingId": "B001",
      "amount": 7500,
      "method": "UPI",
      "status": "SUCCESS"
    }
  ]
}
```

**Files:** `routes/paymentRoutes.js`, `controllers/paymentController.js`, and `models/paymentModel.js`.

**Coordination:** align booking amount, ID, and cancellation checks with Member 2; use Member 1's shared file utility; test valid and invalid payments with Member 4.

**Submission:** payment recording, validation, booking reference validation, simulated processing, retrieval, event emission, and Postman tests.

### Member 4 — Service Requests, Testing, and Documentation

Service request attributes: `requestId`, `bookingId`, `serviceType`, `description`, and `status` (`PENDING`, `IN_PROGRESS`, or `COMPLETED`). Examples include room cleaning, food service, maintenance, extra towels, and laundry.

| Method | Endpoint | Behavior |
| --- | --- | --- |
| POST | `/api/service-requests` | Create a service request |
| GET | `/api/service-requests/booking/:bookingId` | Retrieve requests by booking |
| PATCH | `/api/service-requests/:id` | Update request status |

Create request example:

```json
{
  "bookingId": "B001",
  "serviceType": "ROOM_CLEANING",
  "description": "Please clean the room"
}
```

Creation requires a booking ID, verifies the booking exists and is eligible (for example, not cancelled), validates service type and description, generates a unique ID, sets status to `PENDING`, persists to `serviceRequests.json`, emits `serviceRequestCreated`, and returns the record. Retrieval verifies the booking exists and returns matching requests. Status updates verify the request exists, validate the new status, persist it, and return the updated record.

**Files:** `routes/serviceRequestRoutes.js`, `controllers/serviceRequestController.js`, `models/serviceRequestModel.js`, and `postman/HotelReservationAPI.postman_collection.json`.

#### Postman responsibility

Create a collection with folders for Guest APIs, Room APIs, Booking APIs, Payment APIs, and Service Request APIs. Include requests from all members and document example requests.

Required scenarios include:

| Scenario | Expected result |
| --- | --- |
| Register valid guest | 201 Created |
| Register duplicate email | 409 Conflict |
| Add valid room | 201 Created |
| Create valid booking | 201 Created |
| Book a room for overlapping dates | 409 Conflict |
| Checkout before check-in | 400 Bad Request |
| Book with invalid guest ID | 404 Not Found |
| Book with invalid room ID | 404 Not Found |
| Cancel valid booking | 200 OK |
| Record valid payment | 201 Created |
| Submit negative payment | 400 Bad Request |
| Create a service request with invalid booking | 404 Not Found |

Also test each module's required validation cases, persistence, retrieval, and events. Prepare a testing report and README documentation covering introduction, stack, installation, server startup, endpoints, Postman examples, business rules, and team contributions.

**Submission:** service request APIs and validation, Postman collection, testing report, and README.

## 4. Shared requirements

### JSON formats

`data/guests.json`:

```json
[
  {
    "guestId": "G001",
    "name": "Anu Thomas",
    "email": "anu@gmail.com",
    "phone": "9876543210"
  }
]
```

`data/rooms.json`:

```json
[
  {
    "roomId": "R001",
    "roomNumber": "101",
    "roomType": "Deluxe",
    "pricePerNight": 2500,
    "status": "AVAILABLE"
  }
]
```

`data/bookings.json`:

```json
[
  {
    "bookingId": "B001",
    "guestId": "G001",
    "roomId": "R001",
    "checkInDate": "2026-12-25",
    "checkOutDate": "2026-12-28",
    "numberOfNights": 3,
    "totalAmount": 7500,
    "status": "CONFIRMED"
  }
]
```

`data/payments.json`:

```json
[
  {
    "paymentId": "P001",
    "bookingId": "B001",
    "amount": 7500,
    "method": "UPI",
    "status": "SUCCESS"
  }
]
```

`data/serviceRequests.json`:

```json
[
  {
    "requestId": "SR001",
    "bookingId": "B001",
    "serviceType": "ROOM_CLEANING",
    "description": "Please clean the room",
    "status": "PENDING"
  }
]
```

### Coding and integration rules

1. Use `require()` and `module.exports`.
2. Use `async`/`await` for file operations.
3. Use the shared `fileHandler.js`.
4. Do not create additional business entities.
5. Every entity must have a unique ID.
6. Validate inputs before storing data.
7. Return meaningful HTTP status codes and handle errors properly.
8. Never hardcode booking cost; calculate it from stored room price and stay dates.
9. Test APIs before pushing code.
10. Do not modify another member's controller or route files without discussion. Coordinate changes to shared files such as `app.js`, `fileHandler.js`, and the event module.

### Shared events

Member 1 creates the shared `bookingEvents.js` event module; the responsible members implement and emit:

| Event | Owner |
| --- | --- |
| `bookingCreated` | Member 2 |
| `bookingCancelled` | Member 2 |
| `paymentRecorded` | Member 3 |
| `serviceRequestCreated` | Member 4 |

## 5. GitHub workflow

Use one repository and work in feature branches:

| Member | Branch |
| --- | --- |
| Member 1 | `feature/guest-room` |
| Member 2 | `feature/booking` |
| Member 3 | `feature/payment` |
| Member 4 | `feature/service-request` |

```sh
git clone YOUR_REPOSITORY_URL
git checkout -b feature/your-module
git add .
git commit -m "Implement your module"
git push origin feature/your-module
```

After pushing, open a pull request into `main` or the team's shared `develop` branch.

## 6. Seven-day schedule

| Day | Member 1 | Member 2 | Member 3 | Member 4 |
| --- | --- | --- | --- | --- |
| 1 | Project setup | Understand booking logic | Understand payment logic | Understand service logic |
| 2 | Guest APIs | Booking creation | Payment creation | Service request creation |
| 3 | Room APIs | Date validation | Payment validation | Request retrieval/update |
| 4 | Availability API | Overlap prevention | Payment retrieval | Postman collection |
| 5 | Integration support | Cancellation/filtering | Integration support | Testing |
| 6 | Fix bugs | Fix bugs | Fix bugs | Complete testing and README |
| 7 | Final integration | Demonstrate booking | Demonstrate payment | Demonstrate service requests |

## 7. Final submission checklist

### Member 1

- [ ] Guest APIs completed
- [ ] Room APIs completed
- [ ] Room availability working
- [ ] Project setup and file handling working

### Member 2

- [ ] Booking creation working
- [ ] Date validation working
- [ ] Overlap prevention working
- [ ] Booking retrieval and cancellation working
- [ ] Booking filters working

### Member 3

- [ ] Payment recording working
- [ ] Payment validation working
- [ ] Payment retrieval working
- [ ] Payment events working

### Member 4

- [ ] Service request creation working
- [ ] Service request retrieval working
- [ ] Service request update working
- [ ] Postman collection completed
- [ ] README and test report completed

### Entire team

- [ ] All modules integrated
- [ ] All four events demonstrated
- [ ] All five JSON files working
- [ ] Error middleware working
- [ ] GitHub repository updated
- [ ] Complete Postman demonstration successful

## 8. Team notes

1. Member 1 completes common project setup first; the other members should not create separate projects.
2. Member 2 coordinates frequently with Member 1 because booking and room availability share reservation-conflict logic.
3. Every member should understand the whole project, not only their assigned module; anyone may be asked about any API or Node.js concept during the final evaluation.
4. The first milestone is a working Express server, shared JSON file utility, common data formats, and the shared GitHub repository. Individual modules follow that milestone.
5. Resolve and record the open decisions on booking date filtering and partial payments with the relevant team members before implementation is finalized.
