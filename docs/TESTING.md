# Testing Guide

ServiceHub is tested at three levels. Run all of them before a submission and note your results in the table at the end.

## 1. Postman collection (API testing)

Files: [`postman/ServiceHub.postman_collection.json`](postman/ServiceHub.postman_collection.json) and [`postman/ServiceHub_Local.postman_environment.json`](postman/ServiceHub_Local.postman_environment.json)

1. Start MongoDB, run `npm run seed`, then `npm run dev` in the backend folder.
2. In Postman choose **Import** and select both files. Select the environment **ServiceHub – Local** (top right).
3. Open the collection and click **Run**. Keep the folder order. The first folder (**00 Setup**) logs in with the demo accounts and saves the tokens as variables.
4. All requests should pass. The collection can be run again and again, because every run creates its own test service and test user.

The collection has 95 requests in 9 folders and checks, for every area:

- the **success case** (status code and response fields),
- **invalid input** (400), **missing token** (401), **wrong role or not the owner** (403), **unknown ids** (404) and **conflicts** (409).

| Folder | What it proves |
| --- | --- |
| 00 Setup | Health check and login for admin, two providers and a customer |
| 01 Authentication | Register, duplicate email, role=admin rejected, weak password, wrong password, injection attempt, token checks |
| 02 Categories | Public read; only admin can create, update, delete |
| 03 Services | Providers create and edit only their own services; validation; filters and pagination |
| 04 Availability | Slot list for a day, past dates and missing dates rejected |
| 05 Bookings | Booking, slot conflict, role checks, past date, status workflow, cancellation, slot freed again |
| 06 Reviews | Review rules, automatic rating, admin removal |
| 07 Admin and users | Statistics, user list, profile update, deactivation blocks login and token |
| 08 Error handling | Unknown route, invalid JSON, delete rules |

**Command line (optional).** The same collection can run without the Postman app:

```bash
npx newman run docs/postman/ServiceHub.postman_collection.json -e docs/postman/ServiceHub_Local.postman_environment.json
```

## 2. Automated API tests (Node script)

```bash
cd backend
npm run seed          # fresh data
npm run dev           # in another terminal
npm run test:api      # in this terminal
```

`backend/tests/api.test.js` sends real HTTP requests to the running API (like Postman) and reads the database directly only to check hidden facts, such as "passwords are stored as bcrypt hashes". It prints `PASS` or `FAIL` for each of its 176 checks, including:

- **Security:** password hashing, NoSQL injection attempt, forged or expired tokens, a token whose role was edited, deactivated and deleted accounts, security headers
- **RBAC:** every role against every protected endpoint
- **Booking logic:** past dates, non-working days, slots outside working hours, overlapping bookings of the same provider, a customer booking two places at once, two customers booking the same slot at the same moment (exactly one succeeds), slots freed after reject or cancel, price snapshot
- **Reviews:** only completed bookings, one review per booking, average rating recalculated after add and delete
- **Errors:** invalid JSON, oversized body, unknown routes, invalid ids, CORS

The script adds test users and services to your database. Run `npm run seed` again to reset it.

## 3. Manual frontend checklist

Start both servers, open http://localhost:5173 and try each line. Demo accounts (after `npm run seed`): `customer@servicehub.test`, `provider@servicehub.test`, `admin@servicehub.test`, password `Password123`.

| # | Action | Expected result |
| --- | --- | --- |
| 1 | Open `/my-bookings` while logged out | Redirected to the login page with a message |
| 2 | Register with an empty form, then with a weak password | Field errors are shown, nothing is sent |
| 3 | Register a customer account | Redirected to My bookings, navbar shows name and role |
| 4 | Refresh the page | Still logged in |
| 5 | Log out, then try the wrong password | "Invalid email or password" |
| 6 | As a customer open `/admin` or `/services/new` | "Access denied" page |
| 7 | As a provider add a service (all days, 09:00 to 12:00) | Service created, Edit and Delete buttons visible |
| 8 | As a customer open that service, pick a date | Three slots appear |
| 9 | Select a slot and send the booking request | Success message, slot becomes "Booked" |
| 10 | As the provider open Booking requests | The request is visible with the customer's contact details |
| 11 | Confirm, then mark as completed | Status changes, tabs show the booking under the right status |
| 12 | As the customer open My bookings, Completed tab | "Leave a review" button is visible |
| 13 | Submit a review without stars, then with 4 stars | Error first, then the review is saved |
| 14 | Open the service page | Rating and review are shown |
| 15 | As a customer book and then cancel another slot | Status Cancelled, slot is free again |
| 16 | As the admin open the dashboard | Statistics and latest bookings are shown |
| 17 | As the admin deactivate the customer | The customer can no longer log in |
| 18 | As the admin remove the review | The service rating goes back to "No reviews yet" |

## Your test results

| Test | Date | Result |
| --- | --- | --- |
| Postman collection | | |
| `npm run test:api` | | |
| Manual checklist | | |
