# Manager logins

Demo data only. Every login below uses the password `Password123!`. Log in on the chat page
(http://localhost:5173, or http://localhost:8080 with Docker), or at `POST /auth/login` in the API docs.

**What the manager role is:** Everything an employee can do. Also sees their direct reports' profiles, leave and reviews (not their salaries), approves or rejects their leave and writes their reviews.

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
| `view_reports_profiles` | See the profiles of the people who report to you |
| `view_reports_leave` | See the leave requests of the people who report to you |
| `decide_reports_leave` | Approve or reject the leave requests of the people who report to you |
| `view_reports_reviews` | See the performance reviews of the people who report to you |
| `write_reports_reviews` | Write performance reviews for the people who report to you |
| `view_team_analytics` | See numbers about the people who report to you (headcount, hires, leavers, leave days, review ratings), but not salaries |

## Logins (55 accounts with this role; the first 8)

| Email | Name | Job title | Department | Direct reports |
| --- | --- | --- | --- | --- |
| `leila.ali@gatekeeper.local` (used by the eval) | Leila Ali | Engineering Manager | Engineering | 5 |
| `adam.sharma@gatekeeper.local` | Adam Sharma | Engineering Manager | Engineering | 9 |
| `adam.thomas2@gatekeeper.local` | Adam Thomas | Finance Manager | Finance | 10 |
| `arjun.davis@gatekeeper.local` | Arjun Davis | Marketing Manager | Marketing | 11 |
| `arjun.malik2@gatekeeper.local` | Arjun Malik | Product Manager | Product | 11 |
| `ayesha.garcia@gatekeeper.local` | Ayesha Garcia | Engineering Manager | Engineering | 7 |
| `ayesha.hussain@gatekeeper.local` | Ayesha Hussain | Customer Support Manager | Customer Support | 9 |
| `carlos.hussain@gatekeeper.local` | Carlos Hussain | Head of Product | Product | 3 |

## Things to try in the chat

- Who is in my team?
- Who is off in December?
- Approve Chloe's leave
- How many sick days did my team take this year?
