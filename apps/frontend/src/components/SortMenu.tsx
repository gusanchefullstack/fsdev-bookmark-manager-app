import type { SortOption } from "@bookmark-manager/shared";
import { useBookmarks } from "../context/BookmarksContext";
import styles from "./SortMenu.module.css";

const SORT_LABELS: Record<SortOption, string> = {
  "recent-added": "Recently added",
  "recent-visited": "Recently visited",
  "most-visited": "Most visited",
};

export function SortMenu() {
  const { sort, setSort } = useBookmarks();

  return (
    <div className={styles.wrapper}>
      <img src="/assets/images/icon-sort.svg" alt="" width={16} height={16} />
      <label htmlFor="sort-by" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        Sort by
      </label>
      <select
        id="sort-by"
        className={styles.select}
        value={sort}
        onChange={(e) => setSort(e.target.value as SortOption)}
      >
        {Object.entries(SORT_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
