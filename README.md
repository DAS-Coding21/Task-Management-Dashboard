# Task Management Dashboard

TaskFlow is a task management web application. Users can register, sign in, create tasks, and manage each task's status. The frontend is built with HTML, CSS, and JavaScript. An Express server provides the API, and SQLite stores users and tasks.

## Project Structure

- `frontend/index.html` - Landing page with registration and sign-in forms.
- `frontend/JS/script.js` - Sends registration and sign-in requests.
- `frontend/CSS/style.css` - Landing page styles.
- `dashboard-section/dashboard.html` - Dashboard page structure.
- `dashboard-section/dashboard.js` - Loads tasks, displays task counts, and handles task changes.
- `dashboard-section/style.css` - Dashboard styles.
- `backend/server.js` - Express server and API route registration.
- `backend/controllers/` - User and task request handlers.
- `backend/config/database.js` - SQLite connection and table initialization.
- `backend/database/taskFlow.db` - SQLite database file.

## Run the Backend

Install the backend dependencies and start the server from the `backend` directory:

```sh
npm install
npm start
```

The server listens at `http://localhost:3000`. It loads `JWT_SECRET` and `JWT_EXPIRES_IN` from the repository-root `.env` file when available. For local development, the server has fallback JWT settings if these variables are not set. Do not use fallback settings for a production deployment.

## Sign-In and Dashboard User

On successful sign-in, `frontend/JS/script.js` stores the user's ID and username in browser `localStorage` under the key `userLoginData`. The value is a JSON array containing an object with `userId` and `userName`.

When the dashboard loads, `dashboard-section/dashboard.js` reads this value and requests that user's tasks. If the stored value is missing or invalid, the dashboard redirects to `frontend/index.html`.

## Dashboard Task Flow

### Loading Tasks

The dashboard requests the signed-in user's tasks:

```text
GET http://localhost:3000/api/tasks/{userId}
```

The server responds with a `success` value and a `tasks` array. The dashboard renders the tasks and updates the total, pending, and completed counts.

### Creating a Task

When the user selects **Add**, the dashboard sends the user ID and task title:

```text
POST http://localhost:3000/api/tasks/
```

The server creates the task with status `pending`. After successful creation, the dashboard fetches the task list again so the new task appears without reloading the page.

### Completing or Reopening a Task

Changing a task's checkbox sends its new status:

```text
PUT http://localhost:3000/api/tasks/{taskId}
```

The supported status values are:

- `pending` - The task is not complete.
- `completed` - The task is complete.

Completed tasks appear checked and use the `label-status` style.

### Deleting a Task

Selecting a task's trash button sends:

```text
DELETE http://localhost:3000/api/tasks/{taskId}
```

After a successful deletion, the dashboard fetches the task list again and refreshes the counts.

### Task Counts

- **Total** is the number of tasks.
- **Pending** counts tasks with status `pending`.
- **Complete** counts tasks with status `completed`.

## API Endpoints

| Purpose | Method | Endpoint |
| --- | --- | --- |
| Register a user | `POST` | `/api/users/register/` |
| Sign in | `POST` | `/api/users/login/` |
| Create a task | `POST` | `/api/tasks/` |
| Get a user's tasks | `GET` | `/api/tasks/{userId}` |
| Update a task's status | `PUT` | `/api/tasks/{taskId}` |
| Delete a task | `DELETE` | `/api/tasks/{taskId}` |

The server also provides the older `/users` and `/tasks` route prefixes as aliases. New frontend requests should use the `/api` endpoints shown above.

## Current Limitations

- If a task status update fails, the dashboard logs the error, but the checkbox and label have already changed visually. Reloading the dashboard shows the status saved by the server.
- The frontend stores the user ID and username in `localStorage`; the dashboard uses this data to decide which tasks to load.
