import type { BookmarkDTO } from "@bookmark-manager/shared";
import { useEffect, useState } from "react";
import { AddEditBookmarkModal } from "../components/AddEditBookmarkModal";
import { BookmarkGrid } from "../components/BookmarkGrid";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";
import { SortMenu } from "../components/SortMenu";
import { useBookmarks } from "../context/BookmarksContext";
import styles from "./HomePage.module.css";

type ModalState = { mode: "add" } | { mode: "edit"; bookmark: BookmarkDTO } | null;
type ConfirmState = { action: "archive" | "delete"; bookmark: BookmarkDTO } | null;

export function HomePage({ view }: { view: "active" | "archived" }) {
  const { bookmarks, isLoading, setView, toggleArchived, removeBookmark } = useBookmarks();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [modalState, setModalState] = useState<ModalState>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  useEffect(() => {
    setView(view);
  }, [view, setView]);

  async function handleConfirm() {
    if (!confirmState) return;
    if (confirmState.action === "archive") {
      await toggleArchived(confirmState.bookmark);
    } else {
      await removeBookmark(confirmState.bookmark.id);
    }
    setConfirmState(null);
  }

  return (
    <div className={styles.page}>
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className={styles.mainColumn}>
        <Header onMenuClick={() => setIsSidebarOpen(true)} onAddClick={() => setModalState({ mode: "add" })} />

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
              onEdit={(bookmark) => setModalState({ mode: "edit", bookmark })}
              onRequestArchiveToggle={(bookmark) => setConfirmState({ action: "archive", bookmark })}
              onRequestDelete={(bookmark) => setConfirmState({ action: "delete", bookmark })}
            />
          )}
        </main>
      </div>

      {modalState ? (
        <AddEditBookmarkModal
          bookmark={modalState.mode === "edit" ? modalState.bookmark : undefined}
          onClose={() => setModalState(null)}
        />
      ) : null}

      {confirmState ? (
        <ConfirmDialog
          title={
            confirmState.action === "delete"
              ? "Delete bookmark"
              : confirmState.bookmark.isArchived
                ? "Unarchive bookmark"
                : "Archive bookmark"
          }
          message={
            confirmState.action === "delete"
              ? `Are you sure you want to permanently delete "${confirmState.bookmark.title}"? This cannot be undone.`
              : confirmState.bookmark.isArchived
                ? `Move "${confirmState.bookmark.title}" back to your main bookmarks?`
                : `Archive "${confirmState.bookmark.title}"? You can find it later in Archived bookmarks.`
          }
          confirmLabel={
            confirmState.action === "delete" ? "Delete" : confirmState.bookmark.isArchived ? "Unarchive" : "Archive"
          }
          isDanger={confirmState.action === "delete"}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmState(null)}
        />
      ) : null}
    </div>
  );
}
