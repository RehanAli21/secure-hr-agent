# Superuser login

Demo data only. Email `admin@gatekeeper.local`, password `Password123!`.

A superuser is not an employee and has no role: it passes **every** permission check in the CRUD API.
It logs in at `POST /auth/superuser/login` in the API docs (http://localhost:8000/docs), not on the
chat page: the chat (`POST /auth/login` in the agent) is for normal users only.

Use it to look around or fix data while developing. Create your own with `python create_superuser.py`.
