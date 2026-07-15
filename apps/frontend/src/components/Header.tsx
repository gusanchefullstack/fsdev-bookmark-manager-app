import { useBookmarks } from "../context/BookmarksContext";
import styles from "./Header.module.css";

interface HeaderProps {
  onMenuClick: () => void;
  onAddClick?: () => void;
}

export function Header({ onMenuClick, onAddClick }: HeaderProps) {
  const { search, setSearch } = useBookmarks();

  return (
    <header className={styles.header}>
      <button className={styles.menuButton} type="button" onClick={onMenuClick} aria-label="Open menu">
        <img src="/assets/images/icon-menu-hamburger.svg" alt="" width={24} height={24} />
      </button>

      <div className={styles.searchWrapper}>
        <img className={styles.searchIcon} src="/assets/images/icon-search.svg" alt="" width={16} height={16} />
        <input
          className={styles.searchInput}
          type="search"
          placeholder="Search by title..."
          aria-label="Search bookmarks by title"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <button className={styles.addButton} type="button" onClick={onAddClick} aria-label="Add Bookmark">
        <img src="/assets/images/icon-add.svg" alt="" width={16} height={16} />
        <span className={styles.addButtonLabel}>Add Bookmark</span>
      </button>

      <img className={styles.avatar} src="/assets/images/image-avatar.webp" alt="Your profile" />
    </header>
  );
}
