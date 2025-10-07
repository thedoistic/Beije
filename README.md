# Email Verification System

A full-stack email verification application built with NestJS (backend) and React (frontend).

## Overview

This project implements a complete email verification flow where users register with their email, receive a verification link, and can check their verification status. The backend is built with NestJS and TypeORM (MySQL), while the frontend uses React with TypeScript and Tailwind CSS for styling.

## Quick Start

If you want to run this locally, you'll need two terminal windows:

```bash
# Terminal 1 - Backend
npm run start:dev

# Terminal 2 - Frontend  
npm run start:frontend
```

Then open `http://localhost:5173` in your browser.

## Project Structure

```
BeijeBackend/
├── src/                          # Backend code
│   ├── user/
│   │   ├── entities/
│   │   │   └── user.entity.ts   # Database model
│   │   ├── dto/
│   │   │   └── create-user.dto.ts
│   │   ├── user.controller.ts   # API endpoints
│   │   └── user.service.ts      # Business logic
│   ├── email/
│   │   └── email.service.ts     # Email sending service
│   ├── config/
│   │   └── database.config.ts
│   ├── app.module.ts
│   └── main.ts
│
├── frontend/                     # React frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── userApi.ts       # API calls
│   │   ├── pages/
│   │   │   ├── Home.tsx         # Registration form
│   │   │   ├── VerifyEmail.tsx  # Handles verification
│   │   │   └── CheckStatus.tsx  # Status checker
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   └── package.json
│
└── test/                         # Test files
```

## Architecture

### Backend (NestJS)

The backend follows NestJS module structure:

**User Module**
- `UserController` - Handles HTTP requests for the three main endpoints
- `UserService` - Contains the business logic (token generation, database operations)
- `User Entity` - TypeORM entity defining the database schema

**Email Module**
- `EmailService` - Handles sending verification emails via Gmail SMTP

### Frontend (React)

The frontend is a single-page application with three main routes:

- **Home** - Registration form where users sign up
- **VerifyEmail** - Automatically verifies the email when user clicks the link
- **CheckStatus** - Allows checking verification status by username

API calls are centralized in `userApi.ts` using Axios.

## API Endpoints

The backend exposes three endpoints:

### 1. POST /user/register
Registers a new user and sends verification email.

**Request body:**
```json
{
  "username": "john",
  "email": "john@example.com"
}
```

**What it does:**
- Generates a random verification token (32 bytes, hex)
- Saves user to database with `isVerified: false`
- Sends verification email with token

### 2. GET /user/verify-email/:username/:verificationToken
Verifies the user's email.

**Returns:**
- `200` - Email verified successfully
- `404` - User not found
- `400` - Invalid token

**What it does:**
- Finds user by username
- Checks if token matches
- Sets `isVerified: true` if valid

### 3. GET /user/check-verification/:username
Checks if a user's email is verified.

**Returns:**
```json
{
  "message": "user is verified"  // or "user is not verified"
}
```

## Setup

### Prerequisites
- Node.js (v16+)
- MySQL database
- Gmail account (for sending emails)

### Installation

1. **Install backend dependencies**
```bash
npm install
```

2. **Install frontend dependencies**
```bash
cd frontend
npm install
cd ..
```

3. **Configure environment variables**

Create a `.env` file in the root directory:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_DATABASE=email_verification

# Email (Gmail SMTP)
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASSWORD=your_app_password

# Application URLs
APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

**Note:** For Gmail, you need to use an [App Password](https://support.google.com/accounts/answer/185833), not your regular password.

4. **Create the database**
```bash
mysql -u root -p
CREATE DATABASE email_verification;
```

5. **Start the application**
```bash
# Backend (port 3000)
npm run start:dev

# Frontend (port 5173) - in another terminal
npm run start:frontend
```

## Tech Stack

### Backend
- **NestJS** - Node.js framework
- **TypeORM** - ORM for database operations
- **MySQL** - Database
- **Nodemailer** - Sending emails
- **TypeScript**

### Frontend
- **React 18**
- **TypeScript**
- **Vite** - Build tool
- **React Router v6** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling

## Testing

The project includes unit tests and E2E tests covering all functionality.

```bash
# Run unit tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# E2E tests
npm run test:e2e
```

**Test coverage:**
- UserService - 13 tests
- UserController - 13 tests  
- EmailService - 15 tests
- E2E tests - 14 tests

Total: 55 test cases

See [TEST_DOCUMENTATION.md](TEST_DOCUMENTATION.md) for detailed test documentation.

## Development Notes

### AI Tools Used

I used AI tools (GitHub Copilot and Cursor) to speed up development, especially for:
- Boilerplate code generation
- TypeORM setup and entities
- React component structure
- Tailwind CSS styling
- Writing tests

The generated code was reviewed and modified as needed.

### Frontend Design

The UI uses Tailwind CSS with a gradient color scheme (blue/indigo/purple). It's fully responsive and includes loading states, error handling, and animations. Check [frontend/FEATURES.md](frontend/FEATURES.md) for more UI details.

### Database Schema

The `user` table has these columns:
- `id` - Primary key (auto-increment)
- `name` - Username (unique)
- `email` - Email address
- `verificationToken` - Random hex string (nullable after verification)
- `isVerified` - Boolean (default: false (0))

## Common Issues

**CORS errors?**  
Make sure both servers are running. The backend is configured to accept requests from `localhost:5173`.

**Emails not sending?**  
Check your Gmail credentials in `.env`. You might need to enable "Less secure app access" or use an App Password.

**Database connection failed?**  
Verify your MySQL credentials in `.env` and make sure MySQL is running.

## License

MIT

## Additional Documentation

- [frontend/README.md](frontend/README.md) - Frontend-specific docs
- [frontend/FEATURES.md](frontend/FEATURES.md) - UI features and design
- [TEST_DOCUMENTATION.md](TEST_DOCUMENTATION.md) - Testing guide
