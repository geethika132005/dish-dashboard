const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const {
  initDb,
  getAllDishes,
  togglePublished,
  getPublishedSnapshot,
  reloadFromDisk,
} = require("./db");

// ── Config ────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const POLL_INTERVAL_MS = 2000; // check for direct-DB changes every 2s

// ── Express + Socket.io Setup ─────────────────────────────────
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PATCH"],
  },
});

app.use(cors());
app.use(express.json());

// ── REST API ──────────────────────────────────────────────────

// GET /api/dishes — return all dishes
app.get("/api/dishes", (_req, res) => {
  try {
    const dishes = getAllDishes();
    res.json(dishes);
  } catch (err) {
    console.error("Error fetching dishes:", err);
    res.status(500).json({ error: "Failed to fetch dishes" });
  }
});

// PATCH /api/dishes/:dishId/toggle — toggle isPublished
app.patch("/api/dishes/:dishId/toggle", (req, res) => {
  try {
    const { dishId } = req.params;
    const updated = togglePublished(dishId);
    if (!updated) {
      return res.status(404).json({ error: "Dish not found" });
    }
    // Update the snapshot immediately so the poller doesn't re-broadcast
    lastSnapshot[updated.dishId] = updated.isPublished;
    // Broadcast the update to ALL connected clients
    io.emit("dish:updated", updated);
    res.json(updated);
  } catch (err) {
    console.error("Error toggling dish:", err);
    res.status(500).json({ error: "Failed to toggle dish" });
  }
});

// ── Socket.io ─────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// ── Background Poller (Bonus: detect direct-DB changes) ──────
let lastSnapshot = {};

function startPoller() {
  lastSnapshot = getPublishedSnapshot();

  setInterval(async () => {
    try {
      // Reload the database from disk to pick up external changes
      await reloadFromDisk();
      const current = getPublishedSnapshot();
      let changed = false;

      // Compare with last snapshot
      for (const id in current) {
        if (lastSnapshot[id] !== current[id]) {
          changed = true;
          break;
        }
      }

      // Check if dishes were added or removed
      if (!changed) {
        const lastKeys = Object.keys(lastSnapshot);
        const currKeys = Object.keys(current);
        if (lastKeys.length !== currKeys.length) {
          changed = true;
        }
      }

      if (changed) {
        console.log("🔄 Direct DB change detected — broadcasting refresh");
        const dishes = getAllDishes();
        io.emit("dishes:refresh", dishes);
        lastSnapshot = current;
      }
    } catch (err) {
      console.error("Poller error:", err);
    }
  }, POLL_INTERVAL_MS);
}

// ── Start Server ──────────────────────────────────────────────
async function main() {
  await initDb();
  startPoller();

  server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Socket.io ready`);
    console.log(`🔄 Background poller active (every ${POLL_INTERVAL_MS / 1000}s)`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
