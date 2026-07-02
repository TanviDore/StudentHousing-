# Student Housing Hub (UniNest Hub)

A modern, responsive, full-stack web application built exclusively for bachelor students searching for rental accommodations (apartments, PGs, hostels, and shared spaces) near their colleges. It solves real student problems like bait-and-switch listings, finding compatible roommates, managing expense splits, tracking safety parameters, and lodging complaints.

---

## Technical Stack

- **Frontend**: Next.js (App Router, Tailwind CSS, TypeScript, Lucide Icons, Recharts, Leaflet Maps)
- **Backend**: Node.js, Express.js, TypeScript, Socket.IO
- **Database**: SQLite (default local) / PostgreSQL (production) with Prisma ORM
- **Authentication**: JWT token-based auth with a mock Google OAuth simulation

---

## Directory Structure

```
student-housing-hub/
├── backend/                  # Node.js + Express + Prisma + Socket.IO
│   ├── prisma/               # Schema and Database seeds
│   └── src/                  # Controllers, routes, services, sockets
└── frontend/                 # Next.js App Router (Tailwind + TypeScript)
    ├── src/app/              # Next.js Pages (landing, search, dashboard, community, expense)
    ├── src/components/       # Shared UI components (Interactive maps, drawers, overlays)
    └── src/context/          # Auth, Sockets, Theme, Compare contexts
```

---

## Getting Started

### 1. Prerequisite Checks
Make sure you have Node.js (v18+) and npm installed.

### 2. Setup the Backend Server
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Initialize database schema and generate Prisma client (this creates the `dev.db` file):
   ```bash
   npx prisma db push
   ```
3. Seed the database with realistic demo students, owners, properties, reviews, complaints, and forum topics:
   ```bash
   npx prisma db seed
   ```
4. Start the Express backend in development mode:
   ```bash
   npm run dev
   ```
   The backend server will run on `http://localhost:5000`.

### 3. Setup the Frontend Next.js Server
1. Navigate to the frontend folder (in a new terminal):
   ```bash
   cd frontend
   ```
2. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## Demo Credentials

You can log in with any of these pre-seeded users to test the respective user roles:

| Email | Password | Role | Description |
| :--- | :--- | :--- | :--- |
| `student1@student.com` | `student123` | **Student** | Alex Rivers (Delhi University, Roommate Profile logged) |
| `student2@student.com` | `student223` | **Student** | Emma Watson (Delhi University, Roommate Profile logged) |
| `student3@student.com` | `student323` | **Student** | Raj Malhotra (IIT Bombay, Roommate Profile logged) |
| `john@owner.com` | `owner123` | **Property Owner** | John Doe (Manages Stephen Boys PG & Lakeshore Flats) |
| `sarah@owner.com` | `owner123` | **Property Owner** | Sarah Jenkins (Manages Saraswati Girls PG & LPU Nesting) |
| `admin@studenthousing.com` | `admin123` | **System Admin** | Super Admin (Manages approvals & users verification) |

---

## Key Features Visual Walkthrough

- **Map Dashboard**: Interactive Leaflet maps styled with dark/light themes. Displays properties and nearby amenities (supermarkets, gyms, hospital, cafes, transit stops).
- **AI recommendation engine**: Ranks properties by compatibility match percentages based on budget, distance to college, and requested amenities.
- **AI Chatbot**: Talk to "NestBot" directly in the home page bubble. Try typing: *"show PG below 8000 near Delhi University"* or *"girls hostel"* to view live property listings results.
- **Roommate Match Finder**: Connects student profiles based on study hours, budget, sleep schedule, language, cleanliness level, and social hobbies.
- **Expense Splitter**: Log categories details (rent, food, electricity, travel) with PieCharts/BarCharts and compute split shares.
- **Live Sockets Chat**: Send real-time messages with live typing indicators, read receipts, and push notifications alerts.
- **Fraud detection panel**: New listings created by owners are scanned for pricing outliers or duplicate images, automatically holding suspicious cards for admin moderation queue.
