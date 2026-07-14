import { useState } from "react";
import { request } from "../api";

function BlogPostForm({ onCreated }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await request("/api/blogs", {
        method: "POST",

        body: JSON.stringify({
          title,
          body
        })
      });

      setTitle("");
      setBody("");
      onCreated();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card">
      <h2>Create a Post</h2>

      {error && (
        <p className="error">{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="new-title">
          Title
        </label>

        <input
          id="new-title"
          value={title}
          onChange={(event) =>
            setTitle(event.target.value)
          }
          placeholder="Give your post a title"
          required
        />

        <label htmlFor="new-body">
          Body
        </label>

        <textarea
          id="new-body"
          rows="5"
          value={body}
          onChange={(event) =>
            setBody(event.target.value)
          }
          placeholder="Write your post here"
          required
        />

        <button type="submit">
          Share Post
        </button>
      </form>
    </section>
  );
}

export default BlogPostForm;
