import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../context/ThemeContext";
import { Sidebar } from "./Sidebar";

function renderSidebar(props: { isOpen: boolean; onClose: () => void }) {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <Sidebar {...props} />
      </ThemeProvider>
    </MemoryRouter>,
  );
}

const toggleTag = vi.fn();
const clearTags = vi.fn();
let selectedTags: string[] = [];

vi.mock("../context/BookmarksContext", () => ({
  useBookmarks: () => ({
    allTags: ["CSS", "JavaScript", "Tools"],
    selectedTags,
    toggleTag,
    clearTags,
  }),
}));

describe("Sidebar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectedTags = [];
  });

  it("stays mounted when closed, so it can be shown via CSS at the desktop breakpoint", () => {
    renderSidebar({ isOpen: false, onClose: vi.fn() });
    expect(screen.getByRole("navigation", { name: "Bookmark navigation" })).toBeInTheDocument();
  });

  it("lists tags and toggles a tag filter on click", async () => {
    const user = userEvent.setup();
    renderSidebar({ isOpen: true, onClose: vi.fn() });

    await user.click(screen.getByLabelText("CSS"));
    expect(toggleTag).toHaveBeenCalledWith("CSS");
  });

  it("shows a clear-filters button only when tags are selected", () => {
    selectedTags = ["CSS"];
    renderSidebar({ isOpen: true, onClose: vi.fn() });
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
  });
});
