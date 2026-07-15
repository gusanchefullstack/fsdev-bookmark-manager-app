import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddEditBookmarkModal } from "./AddEditBookmarkModal";

const addBookmark = vi.fn().mockResolvedValue(undefined);
const editBookmark = vi.fn().mockResolvedValue(undefined);

vi.mock("../context/BookmarksContext", () => ({
  useBookmarks: () => ({ addBookmark, editBookmark }),
}));

describe("AddEditBookmarkModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires at least one tag before submitting", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AddEditBookmarkModal onClose={onClose} />);

    await user.type(screen.getByLabelText("Title"), "Vitest");
    await user.type(screen.getByLabelText("Description"), "A fast test runner.");
    await user.type(screen.getByLabelText("Website URL"), "https://vitest.dev");
    await user.click(screen.getByRole("button", { name: "Add Bookmark" }));

    expect(await screen.findByText("Add at least one tag.")).toBeInTheDocument();
    expect(addBookmark).not.toHaveBeenCalled();
  });

  it("parses comma-separated tags and submits a new bookmark", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AddEditBookmarkModal onClose={onClose} />);

    await user.type(screen.getByLabelText("Title"), "Vitest");
    await user.type(screen.getByLabelText("Description"), "A fast test runner.");
    await user.type(screen.getByLabelText("Website URL"), "https://vitest.dev");
    await user.type(screen.getByLabelText("Tags"), "Testing,  Tools ,");
    await user.click(screen.getByRole("button", { name: "Add Bookmark" }));

    expect(addBookmark).toHaveBeenCalledWith({
      title: "Vitest",
      description: "A fast test runner.",
      url: "https://vitest.dev",
      tags: ["Testing", "Tools"],
    });
    expect(onClose).toHaveBeenCalled();
  });

  it("pre-fills fields and calls editBookmark when a bookmark is passed in", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <AddEditBookmarkModal
        bookmark={{
          id: "bm-1",
          title: "React Docs",
          url: "https://react.dev",
          description: "The library for web and native user interfaces.",
          favicon: "",
          tags: ["JavaScript"],
          pinned: false,
          isArchived: false,
          visitCount: 0,
          createdAt: "2024-01-01T00:00:00Z",
          lastVisited: null,
        }}
        onClose={onClose}
      />,
    );

    expect(screen.getByLabelText("Title")).toHaveValue("React Docs");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(editBookmark).toHaveBeenCalledWith("bm-1", {
      title: "React Docs",
      description: "The library for web and native user interfaces.",
      url: "https://react.dev",
      tags: ["JavaScript"],
    });
  });
});
