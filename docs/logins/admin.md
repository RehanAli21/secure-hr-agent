# Admin logins

Demo data only. Every login below uses the password `Password123!`. Log in on the chat page
(http://localhost:5173, or http://localhost:8080 with Docker), or at `POST /auth/login` in the API docs.

**What the admin role is:** Everything HR can do. Only admins can give someone the admin role or take it away.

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
| `view_all_employees` | See every employee |
| `create_employee` | Add new employees |
| `update_employee` | Change employee details such as job title, department and manager |
| `terminate_employee` | Terminate employees (this also disables their login) |
| `view_all_salaries` | See everyone's salaries |
| `change_salary` | Set a new salary for an employee (but not your own) |
| `change_role` | Change someone's role (but not your own) |
| `manage_departments` | Create, rename and delete departments |
| `delete_records` | Delete departments and performance reviews (they can be restored) |
| `restore_records` | Restore deleted departments and performance reviews |
| `view_audit_log` | Read the audit log of every change |
| `view_analytics` | See numbers about the whole company: headcount, hires, leavers, salary and leave totals, review ratings. Groups of fewer than 5 people are hidden for salaries, leave and ratings, so no one person's details can be worked out |
| `grant_admin_role` | Give someone the admin role, or take it away |

Anyone with active direct reports ALSO gets the manager permissions, whatever their role
(checked live from the org chart on every request).

## Logins (1 accounts with this role; the first 1)

| Email | Name | Job title | Department | Direct reports |
| --- | --- | --- | --- | --- |
| `ava.king@gatekeeper.local` | Ava King | Head of IT | IT | 1 |

## Things to try in the chat

- Everything hr can try
- Make Chloe Miller an admin (only admins can give the admin role; shows a Confirm card)
