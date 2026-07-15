import type { BookmarkDTO } from "@bookmark-manager/shared";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BookmarkCard } from "./BookmarkCard";

const visitBookmark = vi.fn();
const togglePinned = vi.fn();

vi.mock("../context/BookmarksContext", () => ({
  useBookmarks: () => ({ visitBookmark, togglePinned }),
}));

const bookmark: BookmarkDTO = {
  id: "bm-1",
  title: "React Docs",
  url: "https://react.dev",
  description: "The library for web and native user interfaces.",
  favicon: "/assets/images/favicon-react-docs.png",
  tags: ["JavaScript", "Framework"],
  pinned: false,
  isArchived: false,
  visitCount: 5,
  createdAt: "2024-02-20T12:00:00Z",
  lastVisited: null,
};

describe("BookmarkCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the title as a link to the bookmark's URL, its hostname, tags, and meta", () => {
    render(
      <BookmarkCard
        bookmark={bookmark}
        onEdit={vi.fn()}
        onRequestArchiveToggle={vi.fn()}
        onRequestDelete={vi.fn()}
      />,
    );

    const link = screen.getByRole("link", { name: "React Docs" });
    expect(link).toHaveAttribute("href", "https://react.dev");
    expect(screen.getByText("react.dev")).toBeInTheDocument();
    expect(screen.getByText("JavaScript")).toBeInTheDocument();
    expect(screen.getByText("Framework")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("records a visit when the title link is clicked", async () => {
    const user = userEvent.setup();
    render(
      <BookmarkCard
        bookmark={bookmark}
        onEdit={vi.fn()}
        onRequestArchiveToggle={vi.fn()}
        onRequestDelete={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("link", { name: "React Docs" }));
    expect(visitBookmark).toHaveBeenCalledWith(bookmark);
  });

  it("opens the actions menu and triggers edit/pin/archive/delete callbacks", async () => {
    const onEdit = vi.fn();
    const onRequestArchiveToggle = vi.fn();
    const onRequestDelete = vi.fn();
    const user = userEvent.setup();

    render(
      <BookmarkCard
        bookmark={bookmark}
        onEdit={onEdit}
        onRequestArchiveToggle={onRequestArchiveToggle}
        onRequestDelete={onRequestDelete}
      />,
    );

    await user.click(screen.getByRole("button", { name: "More actions for React Docs" }));
    await user.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect(onEdit).toHaveBeenCalledWith(bookmark);

    await user.click(screen.getByRole("button", { name: "More actions for React Docs" }));
    await user.click(screen.getByRole("menuitem", { name: "Pin" }));
    expect(togglePinned).toHaveBeenCalledWith(bookmark);

    await user.click(screen.getByRole("button", { name: "More actions for React Docs" }));
    await user.click(screen.getByRole("menuitem", { name: "Archive" }));
    expect(onRequestArchiveToggle).toHaveBeenCalledWith(bookmark);

    await user.click(screen.getByRole("button", { name: "More actions for React Docs" }));
    await user.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(onRequestDelete).toHaveBeenCalledWith(bookmark);
  });
});
