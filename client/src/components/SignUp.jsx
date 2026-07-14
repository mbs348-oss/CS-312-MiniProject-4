import { useState } from "react";
import { request } from "../api";

function SignUp({ onBack }) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      await request("/api/signup", {
        method: "POST",

        body: JSON.stringify({
          user_id: userId,
          password,
          name
        })
      });

      setMessage("Account created! You can sign in now.");
      setUserId("");
      setPassword("");
      setName("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <section className="card auth-card">
        <h1>Create an Account</h1>

        <p className="muted">
          Join the conversation.
        </p>

        {error && (
          <p className="error">{error}</p>
        )}

        {message && (
          <p className="success">{message}</p>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="signup-user">
            User ID
          </label>

          <input
            id="signup-user"
            value={userId}
            onChange={(event) =>
              setUserId(event.target.value)
            }
            required
          />

          <label htmlFor="signup-password">
            Password
          </label>

          <input
            id="signup-password"
            type="password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
          />

          <label htmlFor="signup-name">
            Name
          </label>

          <input
            id="signup-name"
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            required
          />

          <button type="submit">
            Sign Up
          </button>
        </form>

        <p className="center-text">
          Already registered?{" "}

          <button
            type="button"
            className="link-button"
            onClick={onBack}
          >
            Sign in
          </button>
        </p>
      </section>
    </main>
  );
}

export default SignUp;
