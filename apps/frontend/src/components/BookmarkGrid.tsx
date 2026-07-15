import type { BookmarkDTO } from "@bookmark-manager/shared";
import { BookmarkCard } from "./BookmarkCard";
import styles from "./BookmarkGrid.module.css";

export function BookmarkGrid({ bookmarks, emptyMessage }: { bookmarks: BookmarkDTO[]; emptyMessage: string }) {
  if (bookmarks.length === 0) {
    return <p className={styles.empty}>{emptyMessage}</p>;
  }

  return (
    <div className={styles.grid}>
      {bookmarks.map((bookmark) => (
        <BookmarkCard key={bookmark.id} bookmark={bookmark} />
      ))}
    </div>
  );
}
