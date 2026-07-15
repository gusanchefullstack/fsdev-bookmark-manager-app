import type {
  BookmarkDTO,
  CreateBookmarkInput,
  SortOption,
  UpdateBookmarkInput,
} from "@bookmark-manager/shared";
import { apiFetch } from "./client";

export interface ListBookmarksParams {
  search?: string;
  tags?: string[];
  archived?: boolean;
  sort?: SortOption;
}

export function listBookmarks(params: ListBookmarksParams = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.archived) query.set("archived", "true");
  if (params.sort) query.set("sort", params.sort);
  params.tags?.forEach((tag) => query.append("tags", tag));

  const qs = query.toString();
  return apiFetch<{ bookmarks: BookmarkDTO[] }>(`/bookmarks${qs ? `?${qs}` : ""}`);
}

export function createBookmark(input: CreateBookmarkInput) {
  return apiFetch<{ bookmark: BookmarkDTO }>("/bookmarks", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateBookmark(id: string, input: UpdateBookmarkInput) {
  return apiFetch<{ bookmark: BookmarkDTO }>(`/bookmarks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteBookmark(id: string) {
  return apiFetch<void>(`/bookmarks/${id}`, { method: "DELETE" });
}

export function visitBookmark(id: string) {
  return apiFetch<{ bookmark: BookmarkDTO }>(`/bookmarks/${id}/visit`, { method: "POST" });
}
