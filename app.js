const express = require("express");
const session = require("express-session");
const path = require("path");
require("dotenv").config();

const db = require("./db");

const app = express();
const PORT = 3000;

// basic app setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// keeps login active
app.use(
  session({
    secret: process.env.SESSION_SECRET || "simpleSecret",
    resave: false,
    saveUninitialized: false
  })
);

// sends user info to every page
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// login checker
function mustBeSignedIn(req, res, next) {
  if (!req.session.user) {
    return res.redirect("/signin");
  }

  next();
}

// homepage / blog feed
app.get("/", mustBeSignedIn, async (req, res) => {
  try {
    const posts = await db.query(
      "SELECT * FROM blogs ORDER BY date_created DESC"
    );

    res.render("index", {
      blogs: posts.rows
    });
  } catch (error) {
    console.log(error);
    res.send("Something went wrong loading the blog feed.");
  }
});

// signup page
app.get("/signup", (req, res) => {
  res.render("signup", {
    error: null
  });
});

// signup form
app.post("/signup", async (req, res) => {
  const { user_id, password, name } = req.body;

  try {
    const taken = await db.query(
      "SELECT user_id FROM users WHERE user_id = $1",
      [user_id]
    );

    if (taken.rows.length > 0) {
      return res.render("signup", {
        error: "That user ID is already being used."
      });
    }

    await db.query(
      "INSERT INTO users (user_id, password, name) VALUES ($1, $2, $3)",
      [user_id, password, name]
    );

    res.redirect("/signin");
  } catch (error) {
    console.log(error);
    res.send("Something went wrong while signing up.");
  }
});

// signin page
app.get("/signin", (req, res) => {
  res.render("signin", {
    error: null
  });
});

// signin form
app.post("/signin", async (req, res) => {
  const { user_id, password } = req.body;

  try {
    const account = await db.query(
      "SELECT * FROM users WHERE user_id = $1 AND password = $2",
      [user_id, password]
    );

    if (account.rows.length === 0) {
      return res.render("signin", {
        error: "That login does not match."
      });
    }

    // save user in session
    req.session.user = {
      user_id: account.rows[0].user_id,
      name: account.rows[0].name
    };

    res.redirect("/");
  } catch (error) {
    console.log(error);
    res.send("Something went wrong while signing in.");
  }
});

// logout
app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/signin");
  });
});

// create a post
app.post("/blogs", mustBeSignedIn, async (req, res) => {
  const { title, body } = req.body;
  const currentUser = req.session.user;

  try {
    await db.query(
      `INSERT INTO blogs (creator_name, creator_user_id, title, body)
       VALUES ($1, $2, $3, $4)`,
      [currentUser.name, currentUser.user_id, title, body]
    );

    res.redirect("/");
  } catch (error) {
    console.log(error);
    res.send("Something went wrong creating the post.");
  }
});

// open edit page
app.get("/blogs/:id/edit", mustBeSignedIn, async (req, res) => {
  const blogId = req.params.id;
  const currentUser = req.session.user;

  try {
    const post = await db.query(
      "SELECT * FROM blogs WHERE blog_id = $1",
      [blogId]
    );

    if (post.rows.length === 0) {
      return res.send("Post not found.");
    }

    const selectedPost = post.rows[0];

    // only owner can edit
    if (selectedPost.creator_user_id !== currentUser.user_id) {
      return res.send("You can only edit posts you created.");
    }

    res.render("edit", {
      blog: selectedPost
    });
  } catch (error) {
    console.log(error);
    res.send("Something went wrong opening the edit page.");
  }
});

// save edit
app.post("/blogs/:id/edit", mustBeSignedIn, async (req, res) => {
  const blogId = req.params.id;
  const { title, body } = req.body;
  const currentUser = req.session.user;

  try {
    await db.query(
      `UPDATE blogs
       SET title = $1, body = $2
       WHERE blog_id = $3 AND creator_user_id = $4`,
      [title, body, blogId, currentUser.user_id]
    );

    res.redirect("/");
  } catch (error) {
    console.log(error);
    res.send("Something went wrong saving the edit.");
  }
});

// delete post
app.post("/blogs/:id/delete", mustBeSignedIn, async (req, res) => {
  const blogId = req.params.id;
  const currentUser = req.session.user;

  try {
    await db.query(
      "DELETE FROM blogs WHERE blog_id = $1 AND creator_user_id = $2",
      [blogId, currentUser.user_id]
    );

    res.redirect("/");
  } catch (error) {
    console.log(error);
    res.send("Something went wrong deleting the post.");
  }
});

app.listen(PORT, () => {
  console.log(`Blog app is live at http://localhost:${PORT}`);
});