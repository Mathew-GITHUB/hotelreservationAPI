# Hotel Reservation API

Hotel reservation API project, including simulated payment management.

## Payment management

This module records simulated payments for hotel bookings. It does not connect to a bank or payment gateway. Payment records are stored in `payments.json`.

### Payment record

| Attribute | Description |
| --- | --- |
| `paymentId` | Unique payment identifier |
| `bookingId` | Existing booking reference |
| `amount` | Payment amount in the booking's currency |
| `method` | `UPI`, `CARD`, or `CASH` |
| `status` | `SUCCESS`, `FAILED`, or `PENDING` |

### API

#### `POST /api/payments`

Record a payment. Example request:

```json
{
  "bookingId": "B001",
  "amount": 7500,
  "method": "UPI"
}
```

The controller must require a booking ID, verify the booking exists and is not cancelled, validate a nonnegative amount and supported method, and compare the amount with the server-calculated booking cost/outstanding amount. It generates a unique payment ID, simulates processing, assigns a status, persists the record, emits `paymentRecorded` after a successful recording, and returns the payment details.

#### `GET /api/payments/booking/:bookingId`

Verify the booking exists and return all payment records associated with it:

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

### Business rule to confirm

Coordinate with the booking owner (Member 2) before implementation to confirm whether partial payments are allowed. If they are not, require the full outstanding amount and reject duplicate full payments. If they are, accept and track partial amounts while preventing payment beyond the outstanding balance. Document the agreed rule here before release.

### Module files

```text
routes/paymentRoutes.js
controllers/paymentController.js
models/paymentModel.js
payments.json
```

Use the shared file-handling functions for JSON persistence. Keep booking existence, calculated cost, and cancellation checks aligned with the booking module.

### Postman checks

Cover a valid payment; missing or unknown booking IDs; cancelled bookings; missing, invalid, negative, and mismatched amounts; unsupported methods; duplicate/full or over-balance payments according to the agreed business rule; and retrieval for existing and unknown bookings. Verify persisted records and the `paymentRecorded` event for successful recording.
