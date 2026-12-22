# Demo logins and what each role may do

These come from the demo data (`backend/seed.py`). **Every password is `Password123!`.** They are for
local development only: never use these accounts or this password on a real system.

| Role | Permissions | Accounts | Example login |
| --- | --- | --- | --- |
| [Employee](employee.md) | 7 | 443 | `sara.wilson@gatekeeper.local` |
| [Manager](manager.md) | 13 | 55 | `leila.ali@gatekeeper.local` |
| [Analyst](analyst.md) | 8 | 6 | `liam.king@gatekeeper.local` |
| [HR](hr.md) | 19 | 22 | `grace.raza@gatekeeper.local` |
| [Admin](admin.md) | 20 | 1 | `ava.king@gatekeeper.local` |
| [Superuser](superuser.md) | all | 1 | `admin@gatekeeper.local` (API docs only) |

The permissions are the ones in `backend/app/permissions.py`, and the CRUD API checks them on every
request. A user's live list is `GET /me/permissions`. Two rules apply to everyone:

- **Direct reports make you a manager.** Anyone with active direct reports gets the manager
  permissions, whatever their role (the org chart is checked on every request).
- **Nobody changes their own salary or role, or approves their own leave.** Only admins give or
  take away the admin role.

These files were written from the dev database on 2026-11-19. `python seed.py --reset` makes the same people again.
