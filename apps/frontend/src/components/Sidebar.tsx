import { NavLink, useLocation } from "react-router-dom";
import { useBookmarks } from "../context/BookmarksContext";
import { Logo } from "./Logo";
import styles from "./Sidebar.module.css";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { allTags, selectedTags, toggleTag, clearTags } = useBookmarks();
  const location = useLocation();

  return (
    <>
      {isOpen ? <div className={styles.overlay} onClick={onClose} /> : null}
      <nav
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ""}`}
        aria-label="Bookmark navigation"
      >
        <div className={styles.sidebarHeader}>
          <Logo className={styles.logo} />
          <button className={styles.closeButton} type="button" onClick={onClose} aria-label="Close menu">
            <img src="/assets/images/icon-close.svg" alt="" width={20} height={20} />
          </button>
        </div>

        <div className={styles.nav}>
          <NavLink
            to="/"
            className={`${styles.navLink} ${location.pathname === "/" ? styles.navLinkActive : ""}`}
            onClick={onClose}
            end
          >
            <img src="/assets/images/icon-home.svg" alt="" width={18} height={18} />
            Home
          </NavLink>
          <NavLink
            to="/archived"
            className={`${styles.navLink} ${location.pathname === "/archived" ? styles.navLinkActive : ""}`}
            onClick={onClose}
          >
            <img src="/assets/images/icon-archive.svg" alt="" width={18} height={18} />
            Archived
          </NavLink>
        </div>

        <div>
          <h2 className={styles.tagsHeading}>Tags</h2>
          <ul className={styles.tagsList}>
            {allTags.map((tag) => (
              <li key={tag} className={styles.tagItem}>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag)}
                    onChange={() => toggleTag(tag)}
                  />
                  {tag}
                </label>
              </li>
            ))}
          </ul>
          {selectedTags.length > 0 ? (
            <button className={styles.clearButton} type="button" onClick={clearTags}>
              Clear filters
            </button>
          ) : null}
        </div>
      </nav>
    </>
  );
}
