import { useEffect, useState } from "react";
import { request } from "../api";
import EditPostForm from "./EditPostForm";

function PostList({ refresh }) {
  const [posts, setPosts] = useState([]);
  const [editingPost, setEditingPost] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Reload whenever a post is created
  useEffect(() => {
    setLoading(true);
    setError("");

    request("/api/blogs")
      .then((data) => setPosts(data.blogs))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [refresh]);

  async function deletePost(id) {
    const approved = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!approved) {
      return;
    }

    setError("");

    try {
      await request(`/api/blogs/${id}`, {
        method: "DELETE"
      });

      setPosts((currentPosts) =>
        currentPosts.filter(
          (post) => post.blog_id !== id
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  function updatePost(updatedPost) {
    setPosts((currentPosts) =>
      currentPosts.map((post) =>
        post.blog_id === updatedPost.blog_id
          ? updatedPost
          : post
      )
    );

    setEditingPost(null);
  }

  if (loading) {
    return (
      <section className="feed">
        <h2>Recent Posts</h2>
        <p>Loading posts...</p>
      </section>
    );
  }

  return (
    <section className="feed">
      <h2>Recent Posts</h2>

      {error && (
        <p className="error">{error}</p>
      )}

      {posts.length === 0 && (
        <p className="empty">
          No posts yet. Be the first one.
        </p>
      )}

      {posts.map((post) => {
        if (editingPost?.blog_id === post.blog_id) {
          return (
            <EditPostForm
              key={post.blog_id}
              post={post}
              onSave={updatePost}
              onCancel={() => setEditingPost(null)}
            />
          );
        }

        return (
          <article
            className="post"
            key={post.blog_id}
          >
            <h3>{post.title}</h3>

            <p className="post-info">
              By <strong>{post.creator_name}</strong>
              {" · "}
              {new Date(
                post.date_created
              ).toLocaleString()}
            </p>

            <p className="post-body">
              {post.body}
            </p>

            {post.canEdit && (
              <div className="actions">
                <button
                  type="button"
                  onClick={() => setEditingPost(post)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() =>
                    deletePost(post.blog_id)
                  }
                >
                  Delete
                </button>
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}

export default PostList;