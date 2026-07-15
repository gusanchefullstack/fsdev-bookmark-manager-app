import { useEffect, useState } from "react";
import { BookmarkGrid } from "../components/BookmarkGrid";
import { Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";
import { SortMenu } from "../components/SortMenu";
import { useBookmarks } from "../context/BookmarksContext";
import styles from "./HomePage.module.css";

export function HomePage({ view }: { view: "active" | "archived" }) {
  const { bookmarks, isLoading, setView } = useBookmarks();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setView(view);
  }, [view, setView]);

  return (
    <div className={styles.page}>
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className={styles.mainColumn}>
        <Header onMenuClick={() => setIsSidebarOpen(true)} />

        <main className={styles.content}>
          <div className={styles.contentHeader}>
            <h1 className={styles.heading}>{view === "archived" ? "Archived bookmarks" : "All bookmarks"}</h1>
            <SortMenu />
          </div>

          {isLoading ? (
            <p>Loading bookmarks…</p>
          ) : (
            <BookmarkGrid
              bookmarks={bookmarks}
              emptyMessage={
                view === "archived" ? "You haven't archived any bookmarks yet." : "No bookmarks match your filters."
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}
