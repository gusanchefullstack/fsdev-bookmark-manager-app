import type { BookmarkDTO, CreateBookmarkInput, SortOption, UpdateBookmarkInput } from "@bookmark-manager/shared";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import * as bookmarksApi from "../api/bookmarks";

interface BookmarksContextValue {
  bookmarks: BookmarkDTO[];
  allTags: string[];
  isLoading: boolean;
  view: "active" | "archived";
  setView: (view: "active" | "archived") => void;
  search: string;
  setSearch: (search: string) => void;
  selectedTags: string[];
  toggleTag: (tag: string) => void;
  clearTags: () => void;
  sort: SortOption;
  setSort: (sort: SortOption) => void;
  addBookmark: (input: CreateBookmarkInput) => Promise<void>;
  editBookmark: (id: string, input: UpdateBookmarkInput) => Promise<void>;
  removeBookmark: (id: string) => Promise<void>;
  togglePinned: (bookmark: BookmarkDTO) => Promise<void>;
  toggleArchived: (bookmark: BookmarkDTO) => Promise<void>;
  visitBookmark: (bookmark: BookmarkDTO) => Promise<void>;
}

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const [bookmarks, setBookmarks] = useState<BookmarkDTO[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<"active" | "archived">("active");
  const [search, setSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>("recent-added");

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const [activeRes, archivedRes] = await Promise.all([
        bookmarksApi.listBookmarks({ archived: false }),
        bookmarksApi.listBookmarks({ archived: true }),
      ]);
      const all = [...activeRes.bookmarks, ...archivedRes.bookmarks];
      setAllTags(Array.from(new Set(all.flatMap((b) => b.tags))).sort());

      const res = await bookmarksApi.listBookmarks({
        search: search || undefined,
        tags: selectedTags.length ? selectedTags : undefined,
        archived: view === "archived",
        sort,
      });
      setBookmarks(res.bookmarks);
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedTags, view, sort]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggleTag = useCallback((tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }, []);

  const clearTags = useCallback(() => setSelectedTags([]), []);

  const addBookmark = useCallback(
    async (input: CreateBookmarkInput) => {
      await bookmarksApi.createBookmark(input);
      await refresh();
    },
    [refresh],
  );

  const editBookmark = useCallback(
    async (id: string, input: UpdateBookmarkInput) => {
      await bookmarksApi.updateBookmark(id, input);
      await refresh();
    },
    [refresh],
  );

  const removeBookmark = useCallback(
    async (id: string) => {
      await bookmarksApi.deleteBookmark(id);
      await refresh();
    },
    [refresh],
  );

  const togglePinned = useCallback(
    async (bookmark: BookmarkDTO) => {
      await bookmarksApi.updateBookmark(bookmark.id, { pinned: !bookmark.pinned });
      await refresh();
    },
    [refresh],
  );

  const toggleArchived = useCallback(
    async (bookmark: BookmarkDTO) => {
      await bookmarksApi.updateBookmark(bookmark.id, { isArchived: !bookmark.isArchived });
      await refresh();
    },
    [refresh],
  );

  const visitBookmark = useCallback(
    async (bookmark: BookmarkDTO) => {
      await bookmarksApi.visitBookmark(bookmark.id);
      await refresh();
    },
    [refresh],
  );

  const value = useMemo(
    () => ({
      bookmarks,
      allTags,
      isLoading,
      view,
      setView,
      search,
      setSearch,
      selectedTags,
      toggleTag,
      clearTags,
      sort,
      setSort,
      addBookmark,
      editBookmark,
      removeBookmark,
      togglePinned,
      toggleArchived,
      visitBookmark,
    }),
    [
      bookmarks,
      allTags,
      isLoading,
      view,
      search,
      selectedTags,
      toggleTag,
      clearTags,
      sort,
      addBookmark,
      editBookmark,
      removeBookmark,
      togglePinned,
      toggleArchived,
      visitBookmark,
    ],
  );

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

export function useBookmarks(): BookmarksContextValue {
  const ctx = useContext(BookmarksContext);
  if (!ctx) {
    throw new Error("useBookmarks must be used within a BookmarksProvider");
  }
  return ctx;
}
