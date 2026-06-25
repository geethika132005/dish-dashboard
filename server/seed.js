const { initDb, getDb, save } = require("./db");

const dishes = [
  { dishId: "1", dishName: "Margherita Pizza", imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "2", dishName: "Spaghetti Carbonara", imageUrl: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "3", dishName: "Caesar Salad", imageUrl: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "4", dishName: "Grilled Salmon", imageUrl: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&h=500&fit=crop", isPublished: false },
  { dishId: "5", dishName: "Chicken Tikka Masala", imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "6", dishName: "Beef Burger", imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "7", dishName: "Sushi Platter", imageUrl: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500&h=500&fit=crop", isPublished: false },
  { dishId: "8", dishName: "Pad Thai", imageUrl: "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "9", dishName: "Fish and Chips", imageUrl: "https://images.unsplash.com/photo-1579208030886-b1f5b8ce2f44?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "10", dishName: "Tacos Al Pastor", imageUrl: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "11", dishName: "Ramen Bowl", imageUrl: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&h=500&fit=crop", isPublished: false },
  { dishId: "12", dishName: "Butter Chicken", imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "13", dishName: "Greek Moussaka", imageUrl: "https://images.unsplash.com/photo-1574484284002-952d92456975?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "14", dishName: "Tom Yum Soup", imageUrl: "https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "15", dishName: "Lasagna", imageUrl: "https://images.unsplash.com/photo-1619895092538-128341789043?w=500&h=500&fit=crop", isPublished: false },
  { dishId: "16", dishName: "Pho Bo", imageUrl: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "17", dishName: "BBQ Ribs", imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "18", dishName: "Falafel Wrap", imageUrl: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "19", dishName: "Dim Sum", imageUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500&h=500&fit=crop", isPublished: false },
  { dishId: "20", dishName: "Eggs Benedict", imageUrl: "https://images.unsplash.com/photo-1608039829572-9b5e44d4724e?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "21", dishName: "Biryani", imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "22", dishName: "Lobster Thermidor", imageUrl: "https://images.unsplash.com/photo-1553247407-23251ce81f59?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "23", dishName: "Churros", imageUrl: "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=500&h=500&fit=crop", isPublished: false },
  { dishId: "24", dishName: "Panna Cotta", imageUrl: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "25", dishName: "Croissant", imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038024a?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "26", dishName: "Peking Duck", imageUrl: "https://images.unsplash.com/photo-1518492104633-130d0cc84637?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "27", dishName: "Ceviche", imageUrl: "https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=500&h=500&fit=crop", isPublished: false },
  { dishId: "28", dishName: "Tiramisu", imageUrl: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "29", dishName: "Shakshuka", imageUrl: "https://images.unsplash.com/photo-1590412200988-a436970781fa?w=500&h=500&fit=crop", isPublished: true },
  { dishId: "30", dishName: "Beef Wellington", imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500&h=500&fit=crop", isPublished: true }
];

// ── Seed ──────────────────────────────────────────────────────
async function seed() {
  const db = await initDb();

  // Clear existing data
  db.run("DELETE FROM dishes");

  const stmt = db.prepare(
    "INSERT INTO dishes (dishId, dishName, imageUrl, isPublished) VALUES (?, ?, ?, ?)"
  );

  for (const d of dishes) {
    stmt.run([d.dishId, d.dishName, d.imageUrl, d.isPublished ? 1 : 0]);
  }
  stmt.free();

  save();
  console.log(`✅  Seeded ${dishes.length} dishes into the database.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
