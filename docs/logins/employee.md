# Employee logins

Demo data only. Every login below uses the password `Password123!`. Log in on the chat page
(http://localhost:5173, or http://localhost:8080 with Docker), or at `POST /auth/login` in the API docs.

**What the employee role is:** Sees their own profile, leave, reviews and salary. Changes their own contact details. Submits and cancels their own leave.

## Permissions

| Permission | What it allows |
| --- | --- |
| `view_own_profile` | See your own employee profile |
| `update_own_contact_details` | Change your own phone number and home address |
| `view_own_salary` | See your own salary and its history |
| `view_own_reviews` | See your own performance reviews |
| `view_own_leave` | See your own leave requests |
| `submit_leave` | Ask for leave (annual, sick, unpaid or parental) |
| `cancel_own_leave` | Cancel your own leave: while it is pending, or approved but not started yet |

Anyone with active direct reports ALSO gets the manager permissions, whatever their role
(checked live from the org chart on every request).

## Logins (443 accounts with this role; the first 8)

| Email | Name | Job title | Department |
| --- | --- | --- | --- |
| `sara.wilson@gatekeeper.local` (used by the eval) | Sara Wilson | Executive Assistant | Executive |
| `adam.clark@gatekeeper.local` | Adam Clark | Account Executive | Sales |
| `adam.johnson2@gatekeeper.local` | Adam Johnson | Account Executive | Sales |
| `adam.johnson@gatekeeper.local` | Adam Johnson | QA Engineer | Engineering |
| `adam.lee@gatekeeper.local` | Adam Lee | DevOps Engineer | Engineering |
| `adam.martin@gatekeeper.local` | Adam Martin | DevOps Engineer | Engineering |
| `adam.qureshi@gatekeeper.local` | Adam Qureshi | Senior Software Engineer | Engineering |
| `adam.raza@gatekeeper.local` | Adam Raza | Support Specialist | Customer Support |

## Things to try in the chat

- What is my job title?
- How many sick days did I take this year?
- I want annual leave from 5 to 9 January 2027
- Cancel my leave
