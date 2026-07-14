import { useEffect, useState } from "react";
import { request } from "./api";
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import BlogPostForm from "./components/BlogPostForm";
import PostList from "./components/PostList";
import Profile from "./components/Profile";

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("signin");
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  // Check for an active login
  useEffect(() => {
    request("/api/session")
      .then((data) => {
        setUser(data.user);

        if (data.user) {
          setPage("feed");
        }
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    await request("/api/logout", {
      method: "POST"
    });

    setUser(null);
    setPage("signin");
  }

  if (loading) {
    return <p className="loading">Loading...</p>;
  }

  if (!user) {
    if (page === "signup") {
      return (
        <SignUp
          onBack={() => setPage("signin")}
        />
      );
    }

    return (
      <SignIn
        onLogin={(account) => {
          setUser(account);
          setPage("feed");
        }}
        onSignup={() => setPage("signup")}
      />
    );
  }

  if (page === "profile") {
    return (
      <Profile
        onBack={() => setPage("feed")}
        onLogout={logout}
      />
    );
  }

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>QuickPost</h1>
          <p>Share something worth reading.</p>
        </div>

        <nav>
          <button
            className="nav-button"
            onClick={() => setPage("profile")}
          >
            My Profile
          </button>

          <button
            className="nav-button"
            onClick={logout}
          >
            Logout
          </button>
        </nav>
      </header>

      <p className="welcome">
        Signed in as <strong>{user.name}</strong>
      </p>

      <BlogPostForm
        onCreated={() =>
          setRefresh((count) => count + 1)
        }
      />

      <PostList refresh={refresh} />
    </main>
  );
}

export default App;
