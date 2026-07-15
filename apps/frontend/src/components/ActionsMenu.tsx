import type { BookmarkDTO } from "@bookmark-manager/shared";
import { useEffect, useRef, useState } from "react";
import styles from "./ActionsMenu.module.css";

interface ActionsMenuProps {
  bookmark: BookmarkDTO;
  onEdit: () => void;
  onTogglePin: () => void;
  onToggleArchive: () => void;
  onDelete: () => void;
}

export function ActionsMenu({ bookmark, onEdit, onTogglePin, onToggleArchive, onDelete }: ActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copyLabel, setCopyLabel] = useState("Copy URL");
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

  async function handleCopy() {
    await navigator.clipboard.writeText(bookmark.url);
    setCopyLabel("Copied!");
    setTimeout(() => setCopyLabel("Copy URL"), 1500);
  }

  function runAndClose(action: () => void) {
    action();
    setIsOpen(false);
  }

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <button
        className={styles.trigger}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`More actions for ${bookmark.title}`}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <circle cx="10" cy="4" r="1.5" />
          <circle cx="10" cy="10" r="1.5" />
          <circle cx="10" cy="16" r="1.5" />
        </svg>
      </button>

      {isOpen ? (
        <div className={styles.menu} role="menu">
          <button className={styles.menuItem} type="button" role="menuitem" onClick={() => runAndClose(onEdit)}>
            <img src="/assets/images/icon-edit.svg" alt="" width={16} height={16} />
            Edit
          </button>
          <button className={styles.menuItem} type="button" role="menuitem" onClick={() => runAndClose(onTogglePin)}>
            <img
              src={bookmark.pinned ? "/assets/images/icon-unpin.svg" : "/assets/images/icon-pin.svg"}
              alt=""
              width={16}
              height={16}
            />
            {bookmark.pinned ? "Unpin" : "Pin"}
          </button>
          <button
            className={styles.menuItem}
            type="button"
            role="menuitem"
            onClick={() => runAndClose(onToggleArchive)}
          >
            <img
              src={
                bookmark.isArchived ? "/assets/images/icon-unarchive.svg" : "/assets/images/icon-archive.svg"
              }
              alt=""
              width={16}
              height={16}
            />
            {bookmark.isArchived ? "Unarchive" : "Archive"}
          </button>
          <button className={styles.menuItem} type="button" role="menuitem" onClick={handleCopy}>
            <img src="/assets/images/icon-copy.svg" alt="" width={16} height={16} />
            {copyLabel}
          </button>
          <button
            className={`${styles.menuItem} ${styles.menuItemDanger}`}
            type="button"
            role="menuitem"
            onClick={() => runAndClose(onDelete)}
          >
            <img src="/assets/images/icon-delete.svg" alt="" width={16} height={16} />
            Delete
          </button>
        </div>
      ) : null}
    </div>
  );
}
