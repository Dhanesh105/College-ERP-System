/**
 * ============================================================
 *  EXPORT UTILITIES
 * ============================================================
 *  Handles exporting table data to CSV for Reports (Fees, Attendance, Grades).
 * ============================================================
 */

export interface Column {
  header: string;
  key: string;
  transform?: (value: any, row: any) => string | number;
}

/**
 * Converts an array of objects to a CSV string.
 */
export function convertToCSV(data: Record<string, any>[], columns: Column[]): string {
  try {
    const headers = columns.map((c) => `"${c.header}"`).join(",");
    const rows = data.map((row) => {
      return columns
        .map((col) => {
          let rawValue = row[col.key];
          if (col.transform) {
            rawValue = col.transform(rawValue, row);
          }
          // Escape quotes and wrap in quotes
          const value = String(rawValue ?? "").replace(/"/g, '""');
          return `"${value}"`;
        })
        .join(",");
    });
    return [headers, ...rows].join("\n");
  } catch (error) {
    console.error("Error converting to CSV:", error);
    return "";
  }
}

/**
 * Triggers a browser download for a CSV file.
 */
export function downloadCSV(filename: string, data: Record<string, any>[], columns: Column[]): void {
  const csvContent = convertToCSV(data, columns);
  if (!csvContent) return;

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename.replace(/\s+/g, "_")}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generic table exporter to be used in Admin/Teacher pages.
 */
export interface ExportConfig<T> {
  data: T[];
  columns: Column[];
  filename: string;
}

export function exportData<T extends Record<string, any>>(config: ExportConfig<T>): void {
  downloadCSV(config.filename, config.data as any, config.columns);
}

/**
 * Prints the current page or a specific section.
 */
export function printElement(elementId?: string): void {
  const content = elementId
    ? document.getElementById(elementId)?.innerHTML
    : document.body.innerHTML;

  if (!content) return;

  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  printWindow.document.write(`
    <html>
      <head>
        <title>Print Report</title>
        <style>
          body { font-family: sans-serif; padding: 20px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          h1, h2, h3 { margin-top: 0; }
        </style>
      </head>
      <body>
        ${content}
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();
}
