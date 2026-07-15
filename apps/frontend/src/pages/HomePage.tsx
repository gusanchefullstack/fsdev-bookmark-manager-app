import { useAuth } from "../context/AuthContext";

export function HomePage() {
  const { user, signOut } = useAuth();

  return (
    <main>
      <h1>All bookmarks</h1>
      <p>Signed in as {user?.name}</p>
      <button type="button" onClick={() => signOut()}>
        Log out
      </button>
    </main>
  );
}
