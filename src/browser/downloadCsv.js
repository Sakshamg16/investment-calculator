export function downloadTableAsCSV(headers, rows, filename = "table_data.csv") {
  const csvRows = [];

  // Add headers as the first row
  csvRows.push(headers.join(","));

  // Add rows
  rows.forEach((row) => {
    const formattedRow = row.map((cell) => {
      if (
        typeof cell === "string" &&
        (cell.includes(",") || cell.includes('"') || cell.includes("\n"))
      ) {
        return `"${cell.replace(/"/g, '""')}"`; // Escape double quotes by doubling them
      }
      return cell;
    });
    csvRows.push(formattedRow.join(","));
  });

  // Create CSV blob
  const csvBlob = new Blob([csvRows.join("\n")], { type: "text/csv" });

  // Create a link to trigger the download
  const link = document.createElement("a");
  link.href = URL.createObjectURL(csvBlob);
  link.download = filename;

  // Trigger the download
  link.click();

  // Clean up
  URL.revokeObjectURL(link.href);
}
