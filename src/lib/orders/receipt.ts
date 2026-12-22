import type { Receipt } from "@/lib/api/services/payments";
import { formatDate, formatTaka } from "@/lib/format";

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) => `&#${char.charCodeAt(0)};`,
  );
}

/** A printable, self-contained page built only from what the server sent. */
export function receiptHtml(receipt: Receipt): string {
  const rows: Array<[string, string | null]> = [
    ["Order ID", receipt.orderId],
    ["Transaction ID", receipt.transactionId],
    ["Item", receipt.listingTitle],
    ["Buyer", receipt.buyerName],
    ["Seller", receipt.sellerName],
    ["Payment method", receipt.method],
    ["Paid on", formatDate(receipt.paidAt)],
    ["Amount paid", formatTaka(receipt.amount)],
  ];

  const body = rows
    .filter((row): row is [string, string] => Boolean(row[1]))
    .map(
      ([label, value]) =>
        `<tr><th>${label}</th><td>${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Grabit receipt ${escapeHtml(receipt.transactionId)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.6rem 0;border-bottom:1px solid #ddd;vertical-align:top}td{text-align:right}</style>
</head><body><h1>Grabit.com</h1><p>Payment receipt</p><table>${body}</table></body></html>`;
}
