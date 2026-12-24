# Hotel Room Booking and Reservation API

A basic REST API for hotel staff to manage rooms, guests, bookings, payments and service requests.
Built with Node.js and Express. Data is stored in JSON files.

## How to run
Needs Node.js 18 or newer.

    npm install
    npm start

The server runs at `http://localhost:3000`.

## Folder structure
    server.js        starts the app
    routes/          one router per entity
    middleware/      logger, request queue, error handler
    utils/           file read/write, validation, events
    data/            JSON storage
    postman/         Postman collection

## Endpoints
| Method | URL | Purpose |
|---|---|---|
| POST, GET | /api/guests | Register / list guests |
| GET | /api/guests/:id | One guest |
| POST, GET | /api/rooms | Add / list rooms |
| GET, PATCH | /api/rooms/:id | View / update a room |
| GET | /api/rooms/available?checkIn=&checkOut=&roomType= | Free rooms (roomType optional) |
| POST | /api/bookings | Create booking |
| GET | /api/bookings?status=&date=&guestId= | List and filter (guestId gives guest history) |
| GET | /api/bookings/:id | One booking |
| PATCH | /api/bookings/:id/cancel | Cancel booking |
| POST | /api/payments | Record payment |
| GET | /api/payments/booking/:bookingId | Payments of a booking |
| POST | /api/service-requests | Raise a request |
| GET | /api/service-requests/booking/:bookingId | Requests of a booking |
| PATCH | /api/service-requests/:id | Update request status |

## Sample request bodies
    Guest:    { "name": "Anu", "email": "anu@example.com", "phone": "9876543210" }
    Room:     { "roomNumber": "101", "roomType": "double", "pricePerNight": 2500 }
    Booking:  { "guestId": 1, "roomId": 1, "checkInDate": "2027-01-10", "checkOutDate": "2027-01-12" }
    Payment:  { "bookingId": 1, "amount": 5000, "method": "upi" }
    Service:  { "bookingId": 1, "serviceType": "cleaning", "description": "Extra towels" }
    Update:   { "status": "completed" }

Room types: single, double, deluxe, suite. Room status: available, maintenance.
Payment methods: cash, card, upi. Request status: pending, in-progress, completed.

## Business rules
- Check-out must be after check-in.
- A room cannot have overlapping active bookings. A new guest can check in on the day another checks out.
- Guest and room must exist. The server calculates the cost.
- Cancelling changes the status to `cancelled` and frees the room.
- Payment amounts cannot be negative.
- Payments and service requests need an existing booking that is not cancelled.

## Events
`bookingCreated`, `bookingCancelled`, `paymentRecorded`, `serviceRequestCreated` are printed in the console.

## Testing with Postman
1. Start the server.
2. In Postman, click Import and choose `postman/hotel-api.postman_collection.json`.
3. Run the whole collection, in order.

To reset the data, put `[]` in each file inside `data/`.
