# Help Desk Tracker
Live Demo Link : https://helpdesk-rkbl.onrender.com/
A full-stack MERN application for managing IT support requests. Users can create and track support tickets, while support agents can manage assignments, update ticket statuses, and communicate through comments.

### Main Page
![Dashboard](screenshots/main.png)

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control for requesters and agents.

### Login Page
![Login Page](screenshots/login.png)

### Ticket Management
- Create support tickets with a title, description, category, and priority.
- View tickets with search and filtering.
- Pagination for ticket listings.
- View individual ticket details and comments.
- Requesters can access only their own tickets.

### Ticket Details
![Ticket Details](screenshots/ticket.png)

### Agent Workflow
- Agents can assign tickets to themselves.
- Agents can update ticket statuses.
- Supported ticket transitions:
  - Open → In Progress
  - In Progress → Open
  - In Progress → Resolved
  - Resolved → In Progress
- Agents can add comments to tickets.

### Agent Dashboard
![Agent Dashboard](screenshots/agent-dashboard.png)

### Ticket Categories
- Hardware
- Software
- Network
- Access
- Other

### Priorities
- Low
- Medium
- High

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Testing | Vitest, Supertest, MongoDB Memory Server |
| Version Control | Git, GitHub |

## Project Structure

```text
helpdesk/
│
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Tickets.jsx
│   │   │   └── Ticket.jsx
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── tickets.js
│   │   ├── models.js
│   │   ├── middleware.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   └── api.test.js
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

## Application Architecture

The application follows a client-server architecture.

1. The React frontend handles user interactions and displays ticket information.
2. The frontend communicates with the Express backend through REST APIs.
3. Express routes process requests and apply authentication and authorization middleware.
4. Mongoose models validate and interact with MongoDB.
5. JWT tokens are used to authenticate protected API requests.

## Getting Started

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd helpdesk
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

### 3. Start the backend

```bash
npm run dev
```

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

### 5. Start the frontend

```bash
npm run dev
```

The Vite development server proxies API requests to the backend during local development.

## API Overview

### Authentication Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in and receive a JWT |

### Ticket Routes

All ticket routes require authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tickets` | List tickets with search, filters, and pagination |
| POST | `/api/tickets` | Create a ticket |
| GET | `/api/tickets/:id` | Get ticket details and comments |
| PATCH | `/api/tickets/:id/status` | Update ticket status (agent only) |
| PATCH | `/api/tickets/:id/assign` | Assign ticket to the logged-in agent |
| POST | `/api/tickets/:id/comments` | Add a comment |

## User Roles

**Requester**
- Register and log in.
- Create support tickets.
- View their own tickets.
- Add comments to accessible tickets.

**Agent**
- View and manage tickets.
- Assign tickets to themselves.
- Update ticket statuses according to the workflow.
- Add comments.

New registrations receive the `requester` role by default. Agent roles are assigned directly in the database.

## Running Tests

The backend API tests use Vitest, Supertest, and MongoDB Memory Server.

Run:

```bash
cd server
npm test
```

The tests cover:
- Ticket validation.
- Requester ticket privacy.
- Authentication requirements.
- Role-based permissions.
- Valid and invalid ticket status transitions.

## Screenshots

Screenshots of the deployed application will be added here.

| Login / Registration | Ticket Dashboard |
|---|---|
| To be added | To be added |

| Ticket Details |
|---|
| To be added |

## Known Limitations

- JWT tokens are stored in `localStorage`, making them accessible to scripts running in the application context.
- Login rate limiting and password reset functionality are not implemented.
- Agent roles are assigned directly in the database.
- Agents can only assign tickets to themselves.
- Frontend automated tests are not implemented.
- Email notifications and file attachments are not supported.

## Future Improvements

- Add password reset and email verification.
- Implement login rate limiting.
- Add email notifications for ticket updates.
- Support file attachments.
- Add frontend automated tests.
- Allow agents to assign tickets to other agents.
- Improve reporting and ticket analytics.

## Environment Variables

Never commit your actual `.env` file or expose database credentials and JWT secrets.

Use `.env.example` as a template for required environment variables.

## Author

Developed as a full-stack MERN application to demonstrate authentication, role-based authorization, REST API development, database modeling, and ticket workflow management.
