# Personal Task & Time Tracker

## Setup & Run

### 1. Database
Ensure your PostgreSQL database is running.
Update the `.env` file in the `server` directory with your `DATABASE_URL` if needed.

### 2. Backend
Open a terminal and run:
```bash
cd server
npm install
npx prisma generate
npx prisma db push
npm run start:dev
```
The server will start on `http://localhost:3000`.

### 3. Frontend
Open a **new** terminal and run:
```bash
cd client
npm install
npm run dev
```
The application will be available at `http://localhost:5173`.
