# ZYRA Interior — PVC / UPVC Work Manager

A phone-first work manager for PVC / UPVC interior jobs. Open `index.html` directly in a browser; no login, PIN, or server is required.

## Structure
- **Clients → Rooms → Main Items → Child Parts**: build an estimate in that order.
- When a main item has child parts, its amount is the sum of its child parts. Otherwise it uses its own quantity and rate.
- Rates and per-unit material pricing stay in the work manager only.

## Footer
- **Home**: client list, totals, and the full item breakdown for each client.
- **Payments**: record advances and payments; balance due is calculated automatically.
- **Client Sheet**: clean, print-ready summary showing scope, room subtotals (amount and sq ft), and amounts only. Discounts are amount-based and shown as "With our compliments". Copy summary or share the same text on WhatsApp.

## Notes
- Data is saved locally in the browser (`localStorage`). Use Export JSON / Import JSON on the Home screen to back up or restore it. Clearing browser data removes saved entries unless you have a backup.
- Use Print / Save PDF on the Client Sheet to share or archive it.
- Light and dark themes are available from the header toggle.
- Sample entries are fictional and can be edited or deleted.
