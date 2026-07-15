import type { BookmarkDTO } from "@bookmark-manager/shared";
import { useState } from "react";
import type { FormEvent } from "react";
import { useBookmarks } from "../context/BookmarksContext";
import { ApiError } from "../api/client";
import { Modal } from "./Modal";
import styles from "./AddEditBookmarkModal.module.css";

const DESCRIPTION_MAX_LENGTH = 280;

interface AddEditBookmarkModalProps {
  bookmark?: BookmarkDTO;
  onClose: () => void;
}

export function AddEditBookmarkModal({ bookmark, onClose }: AddEditBookmarkModalProps) {
  const { addBookmark, editBookmark } = useBookmarks();
  const isEditing = Boolean(bookmark);

  const [title, setTitle] = useState(bookmark?.title ?? "");
  const [description, setDescription] = useState(bookmark?.description ?? "");
  const [url, setUrl] = useState(bookmark?.url ?? "");
  const [tagsInput, setTagsInput] = useState(bookmark?.tags.join(", ") ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (tags.length === 0) {
      setError("Add at least one tag.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (bookmark) {
        await editBookmark(bookmark.id, { title, description, url, tags });
      } else {
        await addBookmark({ title, description, url, tags });
      }
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title={isEditing ? "Edit bookmark" : "Add a bookmark"}
      subtitle={
        isEditing
          ? "Update the details for this bookmark."
          : "Save a link with details to keep your collection organized."
      }
      onClose={onClose}
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label htmlFor="bookmark-title">Title</label>
          <input
            id="bookmark-title"
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="bookmark-description">Description</label>
          <textarea
            id="bookmark-description"
            required
            rows={3}
            maxLength={DESCRIPTION_MAX_LENGTH}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <span className={styles.charCount}>
            {description.length}/{DESCRIPTION_MAX_LENGTH}
          </span>
        </div>

        <div className={styles.field}>
          <label htmlFor="bookmark-url">Website URL</label>
          <input
            id="bookmark-url"
            type="url"
            required
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="bookmark-tags">Tags</label>
          <input
            id="bookmark-tags"
            type="text"
            required
            placeholder="e.g. Design, Learning, Tools"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
          />
        </div>

        {error ? <p className={styles.error}>{error}</p> : null}

        <div className={styles.actions}>
          <button className={styles.cancelButton} type="button" onClick={onClose}>
            Cancel
          </button>
          <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
            {isEditing ? "Save changes" : "Add Bookmark"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
