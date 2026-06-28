# Banking System API

A REST API for a banking system built with Node.js, Express.js, MongoDB, and
Mongoose. It supports user authentication, account management, balance
calculation through an immutable ledger, and idempotent money transfers.

## Features

- User registration and login with JWT authentication
- Password hashing with bcrypt
- Multiple accounts per user
- Account balances derived from credit and debit ledger entries
- Atomic transfers using MongoDB transactions
- Idempotency keys to prevent duplicate transfers
- Cookie-based or Bearer-token authentication

## Tech Stack

- Node.js
- Express.js
- MongoDB and Mongoose
- JSON Web Tokens
- bcrypt

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas or a MongoDB replica set

MongoDB transaction support is required for money transfers.

### Installation

```bash
git clone <your-repository-url>
cd Banking-system-using-node.js-express.js-and-mongodb
npm install
```

Copy the example environment file:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your configuration:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
```

Start the application:

```bash
npm run dev
```

For a normal production-style start:

```bash
npm start
```

The API runs at `http://localhost:3000`.

## API Endpoints

### Authentication

| Method | Endpoint | Description | Authentication |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a user | No |
| `POST` | `/api/auth/login` | Log in and receive a JWT | No |

Registration request:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "secure-password"
}
```

### Accounts

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/accounts` | Create an account |
| `GET` | `/api/accounts` | List the authenticated user's accounts |
| `GET` | `/api/accounts/:accountId/balance` | Get an account and its balance |

Create-account request:

```json
{
  "currency": "INR"
}
```

### Transactions

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/transactions` | Transfer money between accounts |

Transfer request:

```json
{
  "fromAccount": "sender_account_id",
  "toAccount": "receiver_account_id",
  "amount": 500,
  "idempotencyKey": "unique-transfer-key"
}
```

Protected routes accept the token returned during registration or login:

```http
Authorization: Bearer your_jwt_token
```

The authentication token can also be supplied through the `token` cookie.

## Project Structure

```text
src/
├── config/        # Database configuration
├── controllers/   # Request handlers and business logic
├── middleware/    # Authentication middleware
├── Model/         # Mongoose models
├── routes/        # API routes
├── app.js         # Express application
└── server.js      # Application entry point
```

## Security

Never commit your `.env` file or real credentials. The repository includes
`.env.example` only as a configuration template.
