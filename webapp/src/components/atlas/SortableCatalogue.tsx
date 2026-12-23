import { useMemo, useState } from "react";
import { CatalogueTable } from "@/components/ui/CatalogueTable";

export interface CatalogueColumn<T> {
  key: string;
  label: string;
  numeric?: boolean;
  render: (row: T) => string;
  sortValue?: (row: T) => string | number;
}

export function SortableCatalogue<T extends { id: string }>({
  rows,
  columns,
  label,
  filterLabel,
  filterPlaceholder,
}: {
  rows: T[];
  columns: CatalogueColumn<T>[];
  label: string;
  filterLabel: string;
  filterPlaceholder: string;
}) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState(columns[0]?.key ?? "id");
  const [direction, setDirection] = useState<"asc" | "desc">("asc");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? rows.filter((row) => columns.some((column) => column.render(row).toLowerCase().includes(q)))
      : rows;
    const column = columns.find((item) => item.key === sortKey) ?? columns[0];
    return [...filtered].sort((a, b) => {
      const left = column.sortValue ? column.sortValue(a) : column.render(a);
      const right = column.sortValue ? column.sortValue(b) : column.render(b);
      const cmp = typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), undefined, { numeric: true });
      return direction === "asc" ? cmp : -cmp;
    });
  }, [rows, columns, query, sortKey, direction]);

  const toggle = (key: string) => {
    if (sortKey === key) setDirection((value) => (value === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setDirection("asc");
    }
  };

  return (
    <div className="atlas-catalogue">
      <label className="atlas-catalogue-filter">
        <span>{filterLabel}</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={filterPlaceholder} />
      </label>
      <CatalogueTable label={label}>
        <table>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} aria-sort={sortKey === column.key ? (direction === "asc" ? "ascending" : "descending") : "none"}>
                  <button type="button" onClick={() => toggle(column.key)}>
                    {column.label}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td key={column.key} className={column.numeric ? "tnum" : undefined}>{column.render(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </CatalogueTable>
    </div>
  );
}
