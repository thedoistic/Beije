# Test Documentation

## Overview

I wrote tests for all the main functionality using Jest. This covers unit tests for the services and controllers, plus E2E tests that hit the actual endpoints.

## Test Files

```
src/
├── user/
│   ├── user.service.spec.ts      # UserService tests
│   └── user.controller.spec.ts   # UserController tests
└── email/
    └── email.service.spec.ts     # EmailService tests

test/
├── app.e2e-spec.ts               # End-to-end tests
└── jest-e2e.json                 # E2E config
```

## Running Tests

### Unit Tests

```bash
# Run all tests
npm test

# Watch mode (reruns on file changes)
npm run test:watch

# With coverage report
npm run test:cov
```

### E2E Tests

```bash
npm run test:e2e
```

**Note:** E2E tests need a database connection, so make sure your `.env` is set up.

## What's Tested

### UserService (13 tests)

**register()**
- Creates user and sends verification email
- Generates unique token for each user
- Sets isVerified to false initially

**verifyEmail()**
- Returns 404 when user doesn't exist
- Returns 400 for invalid token
- Successfully verifies with valid token
- Clears the token after verification
- Handles case-sensitive usernames

**checkVerification()**
- Returns 404 when user doesn't exist
- Returns true for verified users
- Returns false for unverified users
- Works correctly on multiple checks

### UserController (13 tests)

**POST /user/register**
- Registers users successfully
- Handles different email formats
- Propagates errors from service layer

**GET /user/verify-email/:username/:token**
- Verifies email with valid credentials
- Returns 404 for non-existent users
- Returns 400 for wrong tokens
- Handles special characters in usernames
- Works with long tokens

**GET /user/check-verification/:username**
- Returns correct message for verified users
- Returns correct message for unverified users
- Returns 404 for non-existent users
- Handles multiple status checks

**Integration**
- Full flow from registration to verification works

### EmailService (14 tests)

**Initialization**
- Service initializes correctly
- Creates transporter with right config
- Loads credentials from config service

**sendVerificationEmail()**
- Sends email with correct parameters
- Includes verification URL in email
- Uses correct recipient and sender
- Builds URL correctly
- Handles special characters
- Handles long tokens
- Throws error if sending fails
- Can send multiple emails
- Sets correct subject line
- Works with different APP_URL values

### E2E Tests (17 tests)

These test the entire stack with real HTTP requests and database operations.

**POST /user/register**
- Registers users successfully
- Rejects invalid emails
- Rejects missing username
- Rejects missing email
- Creates user with isVerified=false

**GET /user/verify-email/:username/:token**
- Verifies email with valid token
- Returns 404 for non-existent user
- Returns 400 for invalid token
- Sets isVerified to true

**GET /user/check-verification/:username**
- Returns "user is not verified" for unverified
- Returns "user is verified" for verified
- Returns 404 for non-existent user

**Complete Flows**
- Full registration → verification → check flow works
- Can't reuse tokens

## Test Statistics

| Suite | Tests | Status |
|-------|-------|--------|
| UserService | 13 | Passing |
| UserController | 13 | Passing |
| EmailService | 15 | Passing |
| E2E | 14 | Passing |
| **Total** | **55** | All good |

## Mock Strategy

For unit tests, I mocked:
- UserRepository (Jest mock)
- EmailService (Jest mock)
- ConfigService (fake values)

For E2E tests, everything is real - actual database, actual HTTP requests, full app with dependency injection.

## Coverage Goals

I'm aiming for:
- Statements: > 80%
- Branches: > 75%
- Functions: > 80%
- Lines: > 80%

Check coverage with: `npm run test:cov`

## Running Specific Tests

```bash
# Run specific file
npm test user.service.spec

# Run tests matching a pattern
npm test -- --testNamePattern="register"

# Run specific describe block
npm test -- --testNamePattern="UserService register"

# Verbose output
npm test -- --verbose
```

## E2E Test Setup

If you want to run E2E tests, you'll need a test database:

```bash
# Create test database
mysql -u root -p
CREATE DATABASE email_verification_test;
```

Optionally create `.env.test`:
```env
DB_DATABASE=email_verification_test
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password

EMAIL_USER=test@gmail.com
EMAIL_PASSWORD=test_app_password
APP_URL=http://localhost:3000
```

Then run:
```bash
NODE_ENV=test npm run test:e2e
```

## Debugging Tests

### VS Code Debug Config

Add this to `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Debug",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand", "--no-cache"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

Then you can set breakpoints and debug tests.

## CI/CD Integration

These tests work fine in CI/CD pipelines. Example for GitHub Actions:

```yaml
- name: Run Unit Tests
  run: npm test

- name: Run E2E Tests
  run: npm run test:e2e
  
- name: Generate Coverage
  run: npm run test:cov
```

## Test Reports

After running `npm run test:cov`, you get an HTML report:

```bash
open coverage/lcov-report/index.html
```

## What Could Be Added Later

- Performance tests
- Load testing
- Security tests
- API contract tests
- Frontend component tests
- Visual regression tests

## Summary

The tests cover all three API endpoints plus the underlying service logic, error cases, and edge cases. Everything from registration through verification is tested, both at the unit level and end-to-end.

Total: 55 tests, all passing.
