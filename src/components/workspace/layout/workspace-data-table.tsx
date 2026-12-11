import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type WorkspaceDataTableColumn<T> = {
  id: string;
  header: string;
  headerClassName?: string;
  cell: (row: T) => ReactNode;
  className?: string;
};

export type WorkspaceDataTableAuthorRow = {
  /** Crew or agent initials when no custom author node is passed. */
  authorInitials?: string;
  author?: ReactNode;
  primary: string;
  secondary?: string;
  metric?: ReactNode;
};

export function WorkspaceDataTableInitials({ label }: { label: string }) {
  const trimmed = label.trim().slice(0, 2).toUpperCase();
  return (
    <span className="workspace-data-table__initials" aria-hidden>
      {trimmed || "?"}
    </span>
  );
}

/** Opinionated three-column layout: author, label/meta, right metric. */
export function WorkspaceDataTable({
  rows,
  getRowKey,
  metricHeader = "Amount",
  className,
  emptyMessage = "No rows to show.",
}: {
  rows: WorkspaceDataTableAuthorRow[];
  getRowKey: (row: WorkspaceDataTableAuthorRow, index: number) => string;
  metricHeader?: string;
  className?: string;
  emptyMessage?: string;
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted">{emptyMessage}</p>;
  }

  return (
    <div className={cn("workspace-scroll-x", className)}>
      <table className="workspace-data-table">
        <thead>
          <tr>
            <th scope="col" className="workspace-data-table__author-cell">
              <span className="sr-only">Owner</span>
            </th>
            <th scope="col">Item</th>
            <th scope="col" className="workspace-data-table__metric-head">
              {metricHeader}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={getRowKey(row, index)}>
              <td className="workspace-data-table__author-cell">
                {row.author ??
                  (row.authorInitials ? <WorkspaceDataTableInitials label={row.authorInitials} /> : null)}
              </td>
              <td>
                <p className="workspace-data-table__primary">{row.primary}</p>
                {row.secondary ? <p className="workspace-data-table__secondary">{row.secondary}</p> : null}
              </td>
              <td className="workspace-data-table__metric-cell">{row.metric ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Generic table when panels need custom columns. */
export function WorkspaceDataTableGeneric<T>({
  columns,
  rows,
  getRowKey,
  className,
  emptyMessage = "No rows to show.",
}: {
  columns: WorkspaceDataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T, index: number) => string;
  className?: string;
  emptyMessage?: string;
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted">{emptyMessage}</p>;
  }

  return (
    <div className={cn("workspace-scroll-x", className)}>
      <table className="workspace-data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.id} scope="col" className={col.headerClassName}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={getRowKey(row, index)}>
              {columns.map((col) => (
                <td key={col.id} className={col.className}>
                  {col.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}