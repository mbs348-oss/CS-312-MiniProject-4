# CS-312 Mini-Project-4

This is a simple blog web application built with React, Node.js, Express, and PostgreSQL.

This project builds on my previous EJS blog application. The main update was replacing the EJS frontend with React and changing the Express routes to return JSON.

## Features

- Create an account
- Sign in and sign out
- View all blog posts
- Create new posts
- Edit your own posts
- Delete your own posts
- View your profile and personal posts
- Responsive layout for desktop and mobile

## Technologies Used

- React
- Vite
- Node.js
- Express.js
- PostgreSQL
- Express Session
- CSS

## Project Structure

```text
CS-312-MiniProject-4/
├── app.js
├── db.js
├── package.json
├── planning.md
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js
        ├── main.jsx
        ├── styles.css
        └── components/
            ├── BlogPostForm.jsx
            ├── EditPostForm.jsx
            ├── PostList.jsx
            ├── Profile.jsx
            ├── SignIn.jsx
            └── SignUp.jsx
```

## Setup

Install the backend packages from the main project folder:

```bash
npm install
```

Install the frontend packages:

```bash
cd client
npm install
```

Create a `.env` file in the main project folder:

```env
DB_USER=your_postgres_username
DB_HOST=localhost
DB_NAME=your_database_name
DB_PASSWORD=your_postgres_password
DB_PORT=5432
SESSION_SECRET=your_secret
```

Make sure PostgreSQL is running and that the `users` and `blogs` tables exist.

## Run the Project

Start the backend from the main project folder:

```bash
npm run dev
```

Start React in a second terminal:

```bash
cd client
npm run dev
```

Open the React link shown in the terminal, usually:

```text
http://localhost:5173
```

## How It Works

The Express backend connects to PostgreSQL and returns blog data as JSON.

The React frontend uses `fetch` to communicate with the backend. React state is used to create, edit, delete, and display posts without refreshing the whole page.

Users can only edit or delete posts they created. Ownership is checked by both the frontend and backend.

## Notes

Passwords are stored as plain text for this project. A real public application should hash passwords before saving them.

## Author

Matthew Schultz (mbs348)
CS 312 Mini-Project-4
