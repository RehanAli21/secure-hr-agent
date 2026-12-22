# Analyst logins

Demo data only. Every login below uses the password `Password123!`. Log in on the chat page
(http://localhost:5173, or http://localhost:8080 with Docker), or at `POST /auth/login` in the API docs.

**What the analyst role is:** Everything an employee can do. Also sees company-wide numbers (headcount, hires, leavers, salary and leave totals, review ratings), but never one person's record.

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
| `view_analytics` | See numbers about the whole company: headcount, hires, leavers, salary and leave totals, review ratings. Groups of fewer than 5 people are hidden for salaries, leave and ratings, so no one person's details can be worked out |

Anyone with active direct reports ALSO gets the manager permissions, whatever their role
(checked live from the org chart on every request).

## Logins (6 accounts with this role; the first 6)

| Email | Name | Job title | Department | Direct reports |
| --- | --- | --- | --- | --- |
| `liam.king@gatekeeper.local` (used by the eval) | Liam King | Financial Analyst | Finance | 0 |
| `david.ali@gatekeeper.local` | David Ali | Financial Analyst | Finance | 0 |
| `ethan.jones@gatekeeper.local` | Ethan Jones | Financial Analyst | Finance | 0 |
| `mahnoor.tanaka@gatekeeper.local` | Mahnoor Tanaka | Financial Analyst | Finance | 0 |
| `ryan.wilson@gatekeeper.local` | Ryan Wilson | Financial Analyst | Finance | 0 |
| `yusuf.garcia@gatekeeper.local` | Yusuf Garcia | Financial Analyst | Finance | 0 |

## Things to try in the chat

- What is the average salary by department?
- How many sick days were taken per month?
- How many people left in 2026?
- What is Chloe Miller's salary? (refused: no records)
