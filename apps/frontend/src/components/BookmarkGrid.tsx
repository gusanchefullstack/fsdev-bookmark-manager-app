import type { BookmarkDTO } from "@bookmark-manager/shared";
import { BookmarkCard } from "./BookmarkCard";
import styles from "./BookmarkGrid.module.css";

interface BookmarkGridProps {
  bookmarks: BookmarkDTO[];
  emptyMessage: string;
  onEdit: (bookmark: BookmarkDTO) => void;
  onRequestArchiveToggle: (bookmark: BookmarkDTO) => void;
  onRequestDelete: (bookmark: BookmarkDTO) => void;
}

export function BookmarkGrid({
  bookmarks,
  emptyMessage,
  onEdit,
  onRequestArchiveToggle,
  onRequestDelete,
}: BookmarkGridProps) {
  if (bookmarks.length === 0) {
    return <p className={styles.empty}>{emptyMessage}</p>;
  }

  return (
    <div className={styles.grid}>
      {bookmarks.map((bookmark) => (
        <BookmarkCard
          key={bookmark.id}
          bookmark={bookmark}
          onEdit={onEdit}
          onRequestArchiveToggle={onRequestArchiveToggle}
          onRequestDelete={onRequestDelete}
        />
      ))}
    </div>
  );
}
