import type { BookmarkDTO } from "@bookmark-manager/shared";
import { useBookmarks } from "../context/BookmarksContext";
import { formatShortDate, getHostname } from "../utils/format";
import { ActionsMenu } from "./ActionsMenu";
import styles from "./BookmarkCard.module.css";

interface BookmarkCardProps {
  bookmark: BookmarkDTO;
  onEdit: (bookmark: BookmarkDTO) => void;
  onRequestArchiveToggle: (bookmark: BookmarkDTO) => void;
  onRequestDelete: (bookmark: BookmarkDTO) => void;
}

export function BookmarkCard({ bookmark, onEdit, onRequestArchiveToggle, onRequestDelete }: BookmarkCardProps) {
  const { visitBookmark, togglePinned } = useBookmarks();

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <img className={styles.favicon} src={bookmark.favicon} alt="" width={40} height={40} />
        <div className={styles.titleGroup}>
          <h2 className={styles.title}>
            <a href={bookmark.url} target="_blank" rel="noopener noreferrer" onClick={() => visitBookmark(bookmark)}>
              {bookmark.title}
            </a>
          </h2>
          <p className={styles.hostname}>{getHostname(bookmark.url)}</p>
        </div>
        <ActionsMenu
          bookmark={bookmark}
          onEdit={() => onEdit(bookmark)}
          onTogglePin={() => togglePinned(bookmark)}
          onToggleArchive={() => onRequestArchiveToggle(bookmark)}
          onDelete={() => onRequestDelete(bookmark)}
        />
      </div>

      <p className={styles.description}>{bookmark.description}</p>

      <ul className={styles.tags}>
        {bookmark.tags.map((tag) => (
          <li key={tag} className={styles.tag}>
            {tag}
          </li>
        ))}
      </ul>

      <div className={styles.footer}>
        <span className={styles.footerItem}>
          <img src="/assets/images/icon-visit-count.svg" alt="" width={14} height={14} />
          {bookmark.visitCount}
        </span>
        <span className={styles.footerItem}>
          <img src="/assets/images/icon-last-visited.svg" alt="" width={14} height={14} />
          {formatShortDate(bookmark.lastVisited)}
        </span>
        <span className={styles.footerItem}>
          <img src="/assets/images/icon-created.svg" alt="" width={14} height={14} />
          {formatShortDate(bookmark.createdAt)}
        </span>
        {bookmark.pinned ? (
          <img
            className={styles.pinIndicator}
            src="/assets/images/icon-pin.svg"
            alt="Pinned"
            width={16}
            height={16}
          />
        ) : null}
      </div>
    </article>
  );
}
