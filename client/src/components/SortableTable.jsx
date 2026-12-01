import { useState } from "react";

function SortableTable({ columns, rows, onRowClick, emptyText = "No data found." }) {
  const [sortKey, setSortKey] = useState(columns[0].key);
  const [ascending, setAscending] = useState(true);

  function handleSort(key) {
    if (key === sortKey) {
      setAscending(!ascending);
    } else {
      setSortKey(key);
      setAscending(true);
    }
  }

  const sortedRows = [...rows].sort((a, b) => {
    let x = a[sortKey] ?? "";
    let y = b[sortKey] ?? "";
    if (!isNaN(x) && !isNaN(y) && x !== "" && y !== "") {
      x = Number(x);
      y = Number(y);
    } else {
      x = String(x).toLowerCase();
      y = String(y).toLowerCase();
    }
    if (x < y) return ascending ? -1 : 1;
    if (x > y) return ascending ? 1 : -1;
    return 0;
  });

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable !== false && handleSort(col.key)}
                className={col.sortable !== false ? "sortable" : ""}
              >
                {col.label}
                {sortKey === col.key && (ascending ? " ▲" : " ▼")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedRows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="empty">
                {emptyText}
              </td>
            </tr>
          )}
          {sortedRows.map((row, index) => (
            <tr
              key={row.id ?? index}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={onRowClick ? "clickable" : ""}
            >
              {columns.map((col) => (
                <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default SortableTable;
