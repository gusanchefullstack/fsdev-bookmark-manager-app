import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import styles from "./ProfileMenu.module.css";

export function ProfileMenu() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <button
        className={styles.trigger}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Open profile menu"
      >
        <img className={styles.avatar} src="/assets/images/image-avatar.webp" alt="" />
      </button>

      {isOpen ? (
        <div className={styles.menu} role="menu">
          <div className={styles.userRow}>
            <img className={styles.avatar} src="/assets/images/image-avatar.webp" alt="" />
            <div>
              <div className={styles.userName}>{user?.name}</div>
              <div className={styles.userEmail}>{user?.email}</div>
            </div>
          </div>

          <div className={styles.themeRow}>
            <span>Theme</span>
            <div className={styles.themeToggle}>
              <button
                type="button"
                className={`${styles.themeOption} ${theme === "light" ? styles.themeOptionActive : ""}`}
                onClick={() => theme !== "light" && toggleTheme()}
                aria-label="Use light theme"
                aria-pressed={theme === "light"}
              >
                <img src="/assets/images/icon-light-theme.svg" alt="" width={16} height={16} />
              </button>
              <button
                type="button"
                className={`${styles.themeOption} ${theme === "dark" ? styles.themeOptionActive : ""}`}
                onClick={() => theme !== "dark" && toggleTheme()}
                aria-label="Use dark theme"
                aria-pressed={theme === "dark"}
              >
                <img src="/assets/images/icon-dark-theme.svg" alt="" width={16} height={16} />
              </button>
            </div>
          </div>

          <button className={styles.logoutButton} type="button" role="menuitem" onClick={() => signOut()}>
            <img src="/assets/images/icon-logout.svg" alt="" width={16} height={16} />
            Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
