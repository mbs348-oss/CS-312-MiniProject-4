import { useState } from "react";
import { request } from "../api";

function SignIn({ onLogin, onSignup }) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const data = await request("/api/signin", {
        method: "POST",

        body: JSON.stringify({
          user_id: userId,
          password
        })
      });

      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <section className="card auth-card">
        <h1>Welcome Back</h1>

        <p className="muted">
          Sign in to view the blog.
        </p>

        {error && (
          <p className="error">{error}</p>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="signin-user">
            User ID
          </label>

          <input
            id="signin-user"
            value={userId}
            onChange={(event) =>
              setUserId(event.target.value)
            }
            required
          />

          <label htmlFor="signin-password">
            Password
          </label>

          <input
            id="signin-password"
            type="password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
          />

          <button type="submit">
            Sign In
          </button>
        </form>

        <p className="center-text">
          Need an account?{" "}

          <button
            type="button"
            className="link-button"
            onClick={onSignup}
          >
            Sign up
          </button>
        </p>
      </section>
    </main>
  );
}

export default SignIn;
