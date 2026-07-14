const express = require("express");
const session = require("express-session");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Keep users signed in
app.use(
  session({
    secret: process.env.SESSION_SECRET || "blogSecret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      sameSite: "lax"
    }
  })
);

// Stop guests from using private routes
function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({
      error: "Please sign in first."
    });
  }

  next();
}

// Check the current session
app.get("/api/session", (req, res) => {
  res.json({
    user: req.session.user || null
  });
});

// Create an account
app.post("/api/signup", async (req, res) => {
  const { user_id, password, name } = req.body;

  if (!user_id?.trim() || !password || !name?.trim()) {
    return res.status(400).json({
      error: "Please complete every field."
    });
  }

  try {
    const foundUser = await db.query(
      "SELECT user_id FROM users WHERE user_id = $1",
      [user_id.trim()]
    );

    if (foundUser.rows.length > 0) {
      return res.status(409).json({
        error: "That user ID is already taken."
      });
    }

    await db.query(
      `INSERT INTO users (user_id, password, name)
       VALUES ($1, $2, $3)`,
      [user_id.trim(), password, name.trim()]
    );

    res.status(201).json({
      message: "Account created."
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Could not create the account."
    });
  }
});

// Sign in
app.post("/api/signin", async (req, res) => {
  const { user_id, password } = req.body;

  if (!user_id?.trim() || !password) {
    return res.status(400).json({
      error: "Enter your user ID and password."
    });
  }

  try {
    const result = await db.query(
      `SELECT user_id, name
       FROM users
       WHERE user_id = $1 AND password = $2`,
      [user_id.trim(), password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: "That login does not match."
      });
    }

    req.session.user = result.rows[0];

    res.json({
      user: req.session.user
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Could not sign in."
    });
  }
});

// Sign out
app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");

    res.json({
      message: "Signed out."
    });
  });
});

// Get every blog post
app.get("/api/blogs", requireLogin, async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM blogs ORDER BY date_created DESC"
    );

    const blogs = result.rows.map((blog) => ({
      ...blog,
      canEdit:
        blog.creator_user_id === req.session.user.user_id
    }));

    res.json({ blogs });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Could not load the posts."
    });
  }
});

// Create a blog post
app.post("/api/blogs", requireLogin, async (req, res) => {
  const { title, body } = req.body;
  const user = req.session.user;

  if (!title?.trim() || !body?.trim()) {
    return res.status(400).json({
      error: "Add a title and body."
    });
  }

  try {
    const result = await db.query(
      `INSERT INTO blogs
       (creator_name, creator_user_id, title, body)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        user.name,
        user.user_id,
        title.trim(),
        body.trim()
      ]
    );

    res.status(201).json({
      blog: {
        ...result.rows[0],
        canEdit: true
      }
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Could not create the post."
    });
  }
});

// Update an owned post
app.put("/api/blogs/:id", requireLogin, async (req, res) => {
  const { title, body } = req.body;

  if (!title?.trim() || !body?.trim()) {
    return res.status(400).json({
      error: "Add a title and body."
    });
  }

  try {
    const result = await db.query(
      `UPDATE blogs
       SET title = $1, body = $2
       WHERE blog_id = $3
       AND creator_user_id = $4
       RETURNING *`,
      [
        title.trim(),
        body.trim(),
        req.params.id,
        req.session.user.user_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({
        error: "You can only edit your own posts."
      });
    }

    res.json({
      blog: {
        ...result.rows[0],
        canEdit: true
      }
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Could not update the post."
    });
  }
});

// Delete an owned post
app.delete("/api/blogs/:id", requireLogin, async (req, res) => {
  try {
    const result = await db.query(
      `DELETE FROM blogs
       WHERE blog_id = $1
       AND creator_user_id = $2
       RETURNING blog_id`,
      [
        req.params.id,
        req.session.user.user_id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({
        error: "You can only delete your own posts."
      });
    }

    res.json({
      message: "Post deleted."
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Could not delete the post."
    });
  }
});

// Get profile and personal posts
app.get("/api/profile", requireLogin, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM blogs
       WHERE creator_user_id = $1
       ORDER BY date_created DESC`,
      [req.session.user.user_id]
    );

    res.json({
      user: req.session.user,
      blogs: result.rows
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Could not load the profile."
    });
  }
});

// Use the React build after npm run build
const clientBuild = path.join(__dirname, "client", "dist");

if (fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild));

  app.use((req, res, next) => {
    if (
      req.method === "GET" &&
      !req.path.startsWith("/api")
    ) {
      return res.sendFile(
        path.join(clientBuild, "index.html")
      );
    }

    next();
  });
}

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
