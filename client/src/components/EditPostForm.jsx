import { useState } from "react";
import { request } from "../api";

function EditPostForm({
  post,
  onSave,
  onCancel
}) {
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const data = await request(
        `/api/blogs/${post.blog_id}`,
        {
          method: "PUT",

          body: JSON.stringify({
            title,
            body
          })
        }
      );

      onSave(data.blog);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <article className="post">
      <h3>Edit Post</h3>

      {error && (
        <p className="error">{error}</p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor={`title-${post.blog_id}`}>
          Title
        </label>

        <input
          id={`title-${post.blog_id}`}
          value={title}
          onChange={(event) =>
            setTitle(event.target.value)
          }
          required
        />

        <label htmlFor={`body-${post.blog_id}`}>
          Body
        </label>

        <textarea
          id={`body-${post.blog_id}`}
          rows="5"
          value={body}
          onChange={(event) =>
            setBody(event.target.value)
          }
          required
        />

        <div className="actions">
          <button type="submit">
            Save
          </button>

          <button
            type="button"
            className="gray-button"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </article>
  );
}

export default EditPostForm;