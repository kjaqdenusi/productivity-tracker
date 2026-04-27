# Productivity Tracker

A simple productivity tracking web application for managing tasks and habits.

**Status: Week 4 - In Progress**

## Current Features (Weeks 1-4)

- [x] Project structure and setup
- [x] User registration
- [x] User login with JWT authentication
- [x] Password hashing with bcrypt
- [x] Protected dashboard route

## Planned Features

- [ ] Task CRUD operations (Weeks 5-6)
- [ ] Habit tracking (Weeks 7-8)
- [ ] Streak calculations (Weeks 7-8)
- [ ] Analytics dashboard (Weeks 9-10)
- [ ] UI improvements (Week 6+)

## Tech Stack

- **Frontend:** React, JavaScript, HTML, CSS
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JWT + bcrypt

## Project Structure

```
productivity-tracker/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   └── Dashboard.js
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── authController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   └── User.js
│   ├── routes/
│   │   └── authRoutes.js
│   ├── server.js
│   └── package.json
├── database/
│   └── schema.sql
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- MySQL (v8+)

### Database Setup

1. Start MySQL server
2. Run the schema file:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

### Backend Setup

1. Navigate to backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (copy from `.env.example`):
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=productivity_tracker
   JWT_SECRET=your_secret_key
   PORT=5000
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open http://localhost:3000 in your browser

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user (protected) |

<!-- TODO (Weeks 5-6): Add task endpoints -->
<!-- TODO (Weeks 7-8): Add habit endpoints -->

## Notes

This project is currently in development (Week 4). Many features are placeholder and will be implemented in future weeks.
