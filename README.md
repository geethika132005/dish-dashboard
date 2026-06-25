# 🍽️ Dish Dashboard

A full-stack application to manage and display dish information with **real-time updates** via WebSocket.

![Node.js](https://img.shields.io/badge/Node.js-v18+-green) ![React](https://img.shields.io/badge/React-18-blue) ![Socket.io](https://img.shields.io/badge/Socket.io-4-black)

## ✨ Features

- **Dashboard**: Beautiful dark-mode UI showing all dishes with images, names, and publish status
- **Toggle Status**: One-click publish/unpublish with instant UI feedback
- **Real-Time Updates**: Socket.io WebSocket connection for live updates
- **Direct DB Detection**: Background poller detects changes made directly to the database (bonus feature)
- **Filter**: Filter dishes by published/unpublished status
- **Toast Notifications**: Non-intrusive alerts for every action and real-time event
- **Responsive Design**: Works on mobile, tablet, and desktop

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Database | SQLite (via sql.js) |
| Backend | Node.js + Express |
| Real-time | Socket.io |
| Frontend | React (Vite) |

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- npm

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Seed the Database

```bash
cd server
node seed.js
```

### 3. Start the Backend

```bash
cd server
node server.js
# Server runs on http://localhost:5000
```

### 4. Start the Frontend (in a new terminal)

```bash
cd client
npm run dev
# Client runs on http://localhost:5173
```

### 5. Open the App

Visit [http://localhost:5173](http://localhost:5173) in your browser.

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dishes` | Get all dishes |
| `PATCH` | `/api/dishes/:dishId/toggle` | Toggle publish status |

## 🔄 Real-Time Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `dish:updated` | Server → Client | Single dish toggled via API |
| `dishes:refresh` | Server → Client | Full refresh (direct DB change detected) |

## 🏗️ Architecture

```
dish-dashboard/
├── server/
│   ├── server.js      # Express + Socket.io server
│   ├── db.js          # SQLite database module
│   ├── seed.js        # Database seeding script
│   └── dishes.db      # SQLite database file (generated)
├── client/
│   ├── src/
│   │   ├── App.jsx         # Main app with Socket.io
│   │   ├── components/
│   │   │   ├── Header.jsx  # Stats + connection indicator
│   │   │   └── DishCard.jsx # Dish card with toggle
│   │   └── index.css       # Design system
│   └── index.html
└── README.md
```

## 🧪 Testing Real-Time (Bonus Feature)

To verify that the dashboard detects direct database changes:

1. Start both server and client
2. Open a second terminal and run:
   ```bash
   cd server
   node -e "const {initDb, getDb, save} = require('./db'); initDb().then(() => { getDb().run('UPDATE dishes SET isPublished = 0 WHERE dishId = ?', ['1']); save(); console.log('Done'); process.exit(0); })"
   ```
3. Watch the dashboard — it will automatically update within ~2 seconds!
