require("dotenv").config();
const bcrypt = require("bcrypt");
const pool = require("./database");

async function seedAdmin() {
  const [email, password, name = "System Administrator Account"] = process.argv.slice(2);

  if (!email || !password) {
    console.log('Usage: node seedAdmin.js <email> <password> ["Full Name"]');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, email, address, password_hash, role)
     VALUES ($1, $2, $3, $4, 'ADMIN')
     ON CONFLICT (email)
     DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'ADMIN'
     RETURNING id, name, email, role`,
    [name, email.toLowerCase(), "Head Office", passwordHash]
  );

  console.log("Admin ready:", result.rows[0]);
  await pool.end();
}

seedAdmin().catch((error) => {
  console.error("Could not seed admin:", error.message);
  process.exit(1);
});
