const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const pool = require("./database");
const {registrationSchema,loginSchema,adminUserSchema,storeSchema,ratingSchema,changePasswordSchema,} = require("./schema");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Please log in first." });
  }
}

app.get("/api/health", async (req, res) => {
  try{
    const result = await pool.query("SELECT NOW() AS database_time");
    
    res.json({ 
        message: "API and db are running",
        databaseTime: result.rows[0].database_time, 
    });
  }catch(error){
    console.error(error);
    res.status(500).json({
        message: "COuld not connect to the database"
    });
  }
});

app.post("/api/auth/register", async(req,res)=>{
    const validation = registrationSchema.safeParse(req.body);

    if(!validation.success){
        return res.status(400).json({
            errors: validation.error.issues.map((issue)=>({
                field: issue.path[0],
                message: issue.message,
            })),
        });
    }

    const {name, email, address, password} = validation.data;
    const normalisedEmail = email.toLowerCase();

    try{
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [normalisedEmail]
        );

        if (existingUser.rows.length >0){
            return res.status(409).json({
                message: "An account with this email already existss."
            });
        }

        const passwordHash = await bcrypt.hash(password,10);

        const result = await pool.query(
           `INSERT INTO users (name,email,address,password_hash, role) 
            VALUES ($1,$2,$3,$4,$5)
            RETURNING id, name, email, address, role, created_at`,
            [name, normalisedEmail, address,passwordHash, "USER"]
        );

        res.status(201).json({
            message: "User registered successfully.",
            user: result.rows[0],
        });
    } catch(error){
        console.log("Registration error:", error);

        res.status(500).json({
            message: "Could not register user.",
        });
    }
});

app.post("/api/auth/login", async (req, res) => {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      errors: validation.error.issues.map((issue) => ({
        field: issue.path[0],
        message: issue.message,
      })),
    });
  }

  const { email, password } = validation.data;
  const normalisedEmail = email.toLowerCase();

  try {
    const result = await pool.query(
      `SELECT id, name, email, address, password_hash, role
       FROM users
       WHERE email = $1`,
      [normalisedEmail]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({
        message: "InvaLid Email or Password.",
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Could not log in.",
    });
  }
});

app.get("/api/stores", auth, async (req, res) => {
  const search = req.query.search || "";

  try {
    const result = await pool.query(
      `SELECT
        stores.id,
        stores.name,
        stores.address,
        stores.email,
        COALESCE(ROUND(AVG(ratings.rating)::numeric, 1), 0) AS overall_rating,
        MAX(CASE WHEN ratings.user_id = $1 THEN ratings.rating END) AS user_rating
      FROM stores
      LEFT JOIN ratings ON ratings.store_id = stores.id
      WHERE stores.name ILIKE $2 OR stores.address ILIKE $2
      GROUP BY stores.id
      ORDER BY stores.name ASC`,
      [req.user.userId, `%${search}%`]
    );

    res.json({ stores: result.rows });
  } catch (error) {
    console.error("Get stores error:", error);

    res.status(500).json({
      message: "Could not fetch stores.",
    });
  }
});

app.post("/api/admin/users", auth, async (req, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Only admins can create users.",
    });
  }

  const validation = adminUserSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      errors: validation.error.issues.map((issue) => ({
        field: issue.path[0],
        message: issue.message,
      })),
    });
  }

  const { name, email, address, password, role } = validation.data;
  const normalisedEmail = email.toLowerCase();

  try {
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [normalisedEmail]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, address, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role`,
      [name, normalisedEmail, address, passwordHash, role]
    );

    res.status(201).json({
      message: "User created successfully.",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Create user error:", error);

    res.status(500).json({
      message: "Could not create user.",
    });
  }
});

app.post("/api/admin/stores", auth, async (req, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Only admins can create stores.",
    });
  }

  const validation = storeSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      errors: validation.error.issues.map((issue) => ({
        field: issue.path[0],
        message: issue.message,
      })),
    });
  }

  const { name, email, address, ownerId } = validation.data;
  const normalisedEmail = email.toLowerCase();

  try {
    const owner = await pool.query(
      "SELECT id FROM users WHERE id = $1 AND role = 'OWNER'",
      [ownerId]
    );

    if (owner.rows.length === 0) {
      return res.status(400).json({
        message: "The selected user is not a store owner.",
      });
    }

    const result = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address, owner_id`,
      [name, normalisedEmail, address, ownerId]
    );

    res.status(201).json({
      message: "Store created successfully.",
      store: result.rows[0],
    });
  } catch (error) {
    console.error("Create store error:", error);

    res.status(500).json({
      message: "Could not create store.",
    });
  }
});

app.post("/api/stores/:storeId/ratings", auth, async (req, res) => {
  if (req.user.role !== "USER") {
    return res.status(403).json({
      message: "Only normal users can submit ratings.",
    });
  }

  const storeId = Number(req.params.storeId);
  const validation = ratingSchema.safeParse(req.body);

  if (!Number.isInteger(storeId) || storeId < 1) {
    return res.status(400).json({
      message: "Invalid store id.",
    });
  }

  if (!validation.success) {
    return res.status(400).json({
      errors: validation.error.issues.map((issue) => ({
        field: issue.path[0],
        message: issue.message,
      })),
    });
  }

  try {
    const store = await pool.query(
      "SELECT id FROM stores WHERE id = $1",
      [storeId]
    );

    if (store.rows.length === 0) {
      return res.status(404).json({
        message: "Store not found.",
      });
    }

    const result = await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id)
       DO UPDATE SET rating = EXCLUDED.rating, updated_at = CURRENT_TIMESTAMP
       RETURNING id, user_id, store_id, rating`,
      [req.user.userId, storeId, validation.data.rating]
    );

    res.json({
      message: "Rating saved successfully.",
      rating: result.rows[0],
    });
  } catch (error) {
    console.error("Save rating error:", error);

    res.status(500).json({
      message: "Could not save rating.",
    });
  }
});

app.get("/api/owner/dashboard", auth, async (req, res) => {
  if (req.user.role !== "OWNER") {
    return res.status(403).json({
      message: "Only store owners can view this dashboard.",
    });
  }

  try {
    const storeResult = await pool.query(
      `SELECT
        stores.id,
        stores.name,
        stores.address,
        COALESCE(ROUND(AVG(ratings.rating)::numeric, 1), 0) AS average_rating
      FROM stores
      LEFT JOIN ratings ON ratings.store_id = stores.id
      WHERE stores.owner_id = $1
      GROUP BY stores.id`,
      [req.user.userId]
    );

    const ratingsResult = await pool.query(
      `SELECT
        users.name,
        users.email,
        ratings.rating,
        ratings.updated_at
      FROM ratings
      JOIN users ON users.id = ratings.user_id
      JOIN stores ON stores.id = ratings.store_id
      WHERE stores.owner_id = $1
      ORDER BY ratings.updated_at DESC`,
      [req.user.userId]
    );

    res.json({
      store: storeResult.rows[0] || null,
      ratings: ratingsResult.rows,
    });
  } catch (error) {
    console.error("Owner dashboard error:", error);

    res.status(500).json({
      message: "Could not fetch owner dashboard.",
    });
  }
});

app.get("/api/admin/dashboard", auth, async (req, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Only admins can view this dashboard.",
    });
  }

  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM stores) AS total_stores,
        (SELECT COUNT(*) FROM ratings) AS total_ratings
    `);

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      message: "Could not fetch admin dashboard.",
    });
  }
});

app.get("/api/admin/stores", auth, async (req, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Only admins can view stores.",
    });
  }

  const { name = "", email = "", address = "", sortBy = "name", order = "asc" } = req.query;

  const sortColumns = {
    name: "stores.name",
    email: "stores.email",
    address: "stores.address",
    rating: "overall_rating",
  };

  const sortColumn = sortColumns[sortBy] || sortColumns.name;
  const sortOrder = order.toLowerCase() === "desc" ? "DESC" : "ASC";

  try {
    const result = await pool.query(
      `SELECT
        stores.id,
        stores.name,
        stores.email,
        stores.address,
        COALESCE(ROUND(AVG(ratings.rating)::numeric, 1), 0) AS overall_rating
      FROM stores
      LEFT JOIN ratings ON ratings.store_id = stores.id
      WHERE stores.name ILIKE $1
        AND stores.email ILIKE $2
        AND stores.address ILIKE $3
      GROUP BY stores.id
      ORDER BY ${sortColumn} ${sortOrder}`,
      [`%${name}%`, `%${email}%`, `%${address}%`]
    );

    res.json({ stores: result.rows });
  } catch (error) {
    console.error("Admin store list error:", error);

    res.status(500).json({
      message: "Could not fetch stores.",
    });
  }
});

app.get("/api/admin/users", auth, async (req, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Only admins can view users.",
    });
  }

  const {
    name = "",
    email = "",
    address = "",
    role = "",
    sortBy = "name",
    order = "asc",
  } = req.query;

  const sortColumns = {
    name: "name",
    email: "email",
    address: "address",
    role: "role",
  };

  const sortColumn = sortColumns[sortBy] || sortColumns.name;
  const sortOrder = order.toLowerCase() === "desc" ? "DESC" : "ASC";

  try {
    const result = await pool.query(
      `SELECT id, name, email, address, role
       FROM users
       WHERE name ILIKE $1
         AND email ILIKE $2
         AND address ILIKE $3
         AND role ILIKE $4
       ORDER BY ${sortColumn} ${sortOrder}`,
      [`%${name}%`, `%${email}%`, `%${address}%`, `%${role}%`]
    );

    res.json({ users: result.rows });
  } catch (error) {
    console.error("Admin user list error:", error);

    res.status(500).json({
      message: "Could not fetch users.",
    });
  }
});

app.get("/api/admin/users/:userId", auth, async (req, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Only admins can view user details.",
    });
  }

  const userId = Number(req.params.userId);

  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(400).json({
      message: "Invalid user id.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT
        users.id,
        users.name,
        users.email,
        users.address,
        users.role,
        stores.id AS store_id,
        stores.name AS store_name,
        COALESCE(
          (
            SELECT ROUND(AVG(ratings.rating)::numeric, 1)
            FROM ratings
            WHERE ratings.store_id = stores.id
          ),
          0
        ) AS store_rating
      FROM users
      LEFT JOIN stores ON stores.owner_id = users.id
      WHERE users.id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error("User details error:", error);

    res.status(500).json({
      message: "Could not fetch user details.",
    });
  }
});

app.put("/api/auth/password", auth, async (req, res) => {
  const validation = changePasswordSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      errors: validation.error.issues.map((issue) => ({
        field: issue.path[0],
        message: issue.message,
      })),
    });
  }

  const { currentPassword, newPassword } = validation.data;

  try {
    const result = await pool.query(
      "SELECT password_hash FROM users WHERE id = $1",
      [req.user.userId]
    );

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      result.rows[0].password_hash
    );

    if (!passwordMatches) {
      return res.status(400).json({
        message: "Current password is incorrect.",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await pool.query(
      "UPDATE users SET password_hash = $1 WHERE id = $2",
      [passwordHash, req.user.userId]
    );

    res.json({
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Password update error:", error);

    res.status(500).json({
      message: "Could not update password.",
    });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
