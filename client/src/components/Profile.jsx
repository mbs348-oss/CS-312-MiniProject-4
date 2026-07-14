import { useEffect, useState } from "react";
import { request } from "../api";

function Profile({ onBack, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    request("/api/profile")
      .then((data) => setProfile(data))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>My Profile</h1>
          <p>Your account and personal posts.</p>
        </div>

        <nav>
          <button
            type="button"
            className="nav-button"
            onClick={onBack}
          >
            Back
          </button>

          <button
            type="button"
            className="nav-button"
            onClick={onLogout}
          >
            Logout
          </button>
        </nav>
      </header>

      {error && (
        <p className="error">{error}</p>
      )}

      {!profile && !error && (
        <p className="loading">
          Loading profile...
        </p>
      )}

      {profile && (
        <>
          <section className="card profile-card">
            <div className="avatar">
              {profile.user.name
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <h2>{profile.user.name}</h2>

              <p>
                <strong>User ID:</strong>{" "}
                {profile.user.user_id}
              </p>

              <p>
                <strong>Total posts:</strong>{" "}
                {profile.blogs.length}
              </p>
            </div>
          </section>

          <section className="feed">
            <h2>My Posts</h2>

            {profile.blogs.length === 0 && (
              <p className="empty">
                You have not created any posts yet.
              </p>
            )}

            {profile.blogs.map((post) => (
              <article
                className="post"
                key={post.blog_id}
              >
                <h3>{post.title}</h3>

                <p className="post-info">
                  {new Date(
                    post.date_created
                  ).toLocaleString()}
                </p>

                <p className="post-body">
                  {post.body}
                </p>
              </article>
            ))}
          </section>
        </>
      )}
    </main>
  );
}

export default Profile;
