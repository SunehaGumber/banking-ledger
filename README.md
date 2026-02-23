Banking Ledger Backend System

A backend system that simulates core banking operations such as account creation, balance calculation using a ledger, secure transactions with idempotency, and initial fund allocation using a system account.

Built with Node.js, Express, MongoDB, and Mongoose, following real-world banking design principles.

🚀 Features

- User authentication & authorization
- Account creation per user
- Ledger-based balance calculation (no direct balance field)
- Secure transactions with idempotency keys
- Atomic transactions using MongoDB sessions
- Initial funding via a system account
- Transaction status handling (PENDING, COMPLETED, FAILED, REVERSED)
- Email notifications after successful transactions
- Production-ready deployment support (Render)
- Email notifications after successful transactions

Production-ready deployment support (Render)

## 🧠 Design Principles Used

- Ledger-based accounting (source of truth)
- Idempotency to prevent duplicate transactions
- ACID transactions using MongoDB sessions
- Separation of concerns (controllers, models, services)
- System account for initial funding (real banking concept))

🛠 Tech Stack

- Backend: Node.js, Express.js
- Database: MongoDB (Atlas)
- ODM: Mongoose
- Auth: JWT
- Email: Nodemailer
- Deployment: Render

📂 Project Structure
backend-ledger/
│
├── src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── middleware/
│
├── server.js
├── package.json
├── .gitignore
└── README.md
🔐 Environment Variables

## Create a .env file in the root directory:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLIENT_ID=your_google_oauth_client_id
CLIENT_SECRET=your_google_oauth_client_secret
REFRESH_TOKEN=your_google_oauth_refresh_token
EMAIL_USER=your_email_address

▶️ Running the Project Locally
git clone https://github.com/your-username/backend-ledger.git
cd backend-ledger
npm install
npm run dev

Server runs at:
  http://localhost:5000
