# Help Desk Tracker

**Live Demo:** https://helpdesk-rkbl.onrender.com/

**Video demo:** https://drive.google.com/file/d/1pLHNvtDBjreEi7OYAgEbfmbUsZFNcun9/view?usp=sharing

A full-stack MERN application for managing IT support requests. Users can create and track support tickets, while support agents can manage assignments, update ticket statuses, and communicate through comments.

## Main Page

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
- Search tickets by title.
- Filter tickets by status, priority, and category.
- Backend-supported pagination.
- View individual ticket details and comments.
- Requesters can access only their own tickets.
- Ticket counts are calculated across the matching backend results.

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
| Deployment | Render |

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
│   │   ├── utils.js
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
│   ├── .env.example
│   └── package.json
│
├── screenshots/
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
git clone https://github.com/SSrushti-s/HelpDesk
cd HelpDesk
```

### 2. Configure the backend

```bash
cd server
npm install
```

Copy the example environment file:

```bash
copy .env.example .env
```

Configure the values in `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Use your own MongoDB connection string and a secure JWT secret.

### 3. Start the backend

```bash
npm run dev
```

The backend runs locally on port 5000.

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

For local development, the Vite development server proxies API requests to the backend. The `VITE_API_BASE_URL` variable can remain empty when using this proxy.

### 5. Start the frontend

```bash
npm run dev
```

Open the local Vite URL displayed in your terminal, usually `http://localhost:5173`.

## Deployment

The application is deployed using Render.

- **Frontend:** Render Static Site.
- **Backend:** Render Web Service.
- **Database:** MongoDB Atlas.

Configure the following environment variable in the Render frontend service:

```env
VITE_API_BASE_URL=https://helpdesk-backend-f9pn.onrender.com
```

This variable should contain the backend base URL without an `/api` suffix.

The frontend uses this value to send API requests to the deployed backend. For local development, Vite proxies requests to the local backend instead.

Configure the backend environment variables in the Render backend service:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Do not commit actual environment files or expose database credentials and JWT secrets.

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

## AI Development Experience

AI development tools were used as coding assistants during development. Their suggestions were reviewed against the actual implementation and tested before being accepted.

### Task 1: Understanding the Express Authentication and Request Flow

![Task 1](screenshots/Task-1.png)

- **Tool:** Code0
- **Prompt:** "Explain how a request passes through auth to the ticket routes."
- **AI-generated output:** Code0 explained JWT verification, the `router.use(auth)` middleware, the `findAllowed()` authorization check, and the example flow for `GET /api/tickets/:id`.
- **What I verified:** Checked `server/src/middleware.js` and `server/src/routes/tickets.js` to compare the explanation with the actual implementation.
- **Issue identified:** Code0 incorrectly stated that ticket route handlers receive `req.user` as their first parameter. Express handlers receive `req` and `res`; authenticated user information is attached to `req.user` by the authentication middleware.
- **Outcome:** Identified and corrected the inaccurate explanation, gaining a better understanding of JWT authentication, Express middleware, and route-level authorization.


### Task 2: AI-Assisted Authentication and Authorization Security Review

![Task 2](screenshots/Task-2.png)


- **Tool:** Code0
- **Prompt:** "Review the authentication and authorization implementation in my Help Desk Tracker. Examine the JWT middleware, requester and agent permissions, and ticket access checks. Identify potential security weaknesses or missing authorization checks. Do not modify any files. Explain each finding with the relevant file and code location."
- **AI-generated output:** Code0 identified potential improvements involving authentication rate limiting, JWT revocation, role-based access control, resource access checks, and CORS configuration.
- **What I verified:** Compared the findings against `server/src/middleware.js`, `server/src/routes/tickets.js`, and `server/src/app.js`.
- **Critical evaluation:** Distinguished genuine security improvements from intentional design decisions. For example, returning 404 for both inaccessible and non-existent tickets can prevent disclosure of resource existence. Also identified that the default Express CORS configuration does not enable credentials.
- **Outcome:** Used the AI-generated report as a starting point for security analysis while independently evaluating its recommendations. No source files were modified during this review.

### Task 3: MongoDB and Mongoose Data Model Analysis

![Task 3](screenshots/Task-3.png)


- **Tool:** Code0
- **Prompt:** "Analyze the MongoDB/Mongoose data models used in my Help Desk Tracker. Explain the relationships between users, tickets, and comments, the purpose of references and validation rules, and how the application retrieves related data. Do not modify any files. Suggest improvements if necessary."
- **AI-generated output:** Code0 analyzed the User, Ticket, and Comment models, their ObjectId references, schema validation rules, and the use of Mongoose `populate()` to retrieve related documents.
- **What I evaluated:** Reviewed the explanation of relationships, reference handling, validation, and data retrieval against the application's model and route implementation.
- **Critical evaluation:** Identified inaccurate claims in the AI response, including the assumption that Mongoose references enforce database-level foreign keys and that selecting a password field automatically exposes plaintext credentials.
- **Outcome:** Improved my understanding of MongoDB document relationships, Mongoose references, schema validation, and populated queries while learning to critically evaluate AI-generated technical explanations. No source files were modified during this analysis.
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

Never commit your actual `.env` files or expose database credentials and JWT secrets.

Use `server/.env.example` as a template for the backend environment variables.

The frontend deployment uses `VITE_API_BASE_URL`, configured through the Render frontend environment settings.

## Author

Developed as a full-stack MERN application to demonstrate authentication, role-based authorization, REST API development, database modeling, and ticket workflow management.
