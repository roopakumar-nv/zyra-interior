# CODE_UNDERSTANDING — Interior Work Manager

Idhu `index.html` direct open pannum phone-first app. PIN illai, server illai, login illai.
Ellam `window.ZI` oru namespace-la this parom. ES modules use panna maattom — `file://` la open pannumpo CORS block aagum, adhunaal `<script src="...">` order-la load pannom.

## Folder structure

```
Zyra Interior/
  index.html                 Markup + CSS/script links mattum. Logic inga illa.
  styles/
    tokens.css               Dark/light theme colors, aurora glow variables.
    base.css                 Reset, phone shell, header, footer tabs, buttons/cards.
    home.css                 Stats, search, client cards.
    detail.css               Rooms / main items / child parts + client picker.
    payments.css             Payment rows + shared form field styles.
    sheet.css                Client Sheet (white, print-friendly).
    overlays.css             Bottom-sheet modal + toast.
    responsive.css           Desktop framing + @media print rules.
  js/
    config.js                KEY, inline SVG ICON, unit lists, fictional sample data.
    utils.js                 Formatting + all calculation functions (pure).
    store.js                 db load/save, UI state, client/item lookup.
    ui.js                    Theme, toast, generic modalForm, client picker.
    views/home-list.js       Client list + summary stats + search.
    views/home-detail.js     Client -> Room -> Main Item -> Child parts + edit forms.
    views/payments.js        Payments tab.
    views/sheet.js           Client Sheet + Print/PDF + Copy summary.
    app.js                   Tab switch, render router, event bindings, boot.
  README.md                  Simple usage guide.
```

CSS load order `index.html` la iruppadhu poleyae maintain pannanum: tokens → base → home → detail → payments → sheet → overlays → responsive. Adhu maarum pothu design maarum.

## Script load order (dependency chain)

`config → utils → store → ui → views/home-list → views/home-detail → views/payments → views/sheet → app`

Each file IIFE: `(function (ZI) { ... })(window.ZI = window.ZI || {});`
`app.js` kadaisi-la `init()` call pannum; adhunaal mattum ellam ready aagirukkum.

## Data model (`localStorage` key: `zyra_interior_v1`)

```
db = {
  theme: 'dark' | 'light',
  selected: clientId,
  clients: [
    {
      id, name, site, date, discount,        // discount = amount only, never %
      rooms: [
        { id, name, items: [
            { id, name, qty, unit, rate, children: [
                { id, name, qty, unit, rate }
            ]}
        ]}
      ],
      payments: [ { id, date, amount, mode, note } ]
    }
  ]
}
```

`ZI.state` (memory-la mattum): `activeTab`, `detailOpen`, `searchTerm`.

## Calculation rules (`js/utils.js`)

- `lineTotal(part)` = `qty × rate`
- `itemTotal(item)` = child parts irundha `sum(child lineTotal)`, illana `qty × item.rate`
- `subTotal(client)` = ellam room/item totals sum
- `netTotal(client)` = `max(0, subTotal - discount)` — discount amount-only, soft wording "✦ With our compliments"
- `paidTotal(client)` = ellam payments sum
- `balance(client)` = `max(0, netTotal - paidTotal)`

**Client Sheet rule:** `views/sheet.js` la `rate` / per-sq-ft material rate ellai; qty + amount mattum kaattum. Rate fields work-side (`views/home-detail.js` forms) la mattum irukkum. Puthu field add pannumpo idhu muriyadhu nu check pannanum.

## Navigation

Footer 3 tabs: `Home · Payments · Client Sheet`.
`app.js` `switchTab(tab)` → `.tab` / `.view` `.on` class toggle → `ZI.render()` → `window.scrollTo`.
`Home` la client card click panna `state.detailOpen = true`; "All clients" click panna false aagum.

## Puthu feature / change panna enna

1. **Colors / spacing**: `styles/tokens.css` (or theme-ku relevant CSS file).
2. **Calculation**: `js/utils.js` mattum maathum; views ellam adhey functions use pannum.
3. **Puthu form field**: `js/views/home-detail.js` (or `payments.js`) fields array-la add pannum; `ZI.modalForm` avanai render pannum.
4. **Puthu tab**: `index.html` footer-la button + `<section class="view">`, app.js `render()` router-la oru branch, `js/views/` la puthu file.
5. **Storage key / sample data**: `js/config.js`. Key maathina purana local data reading aagadhu — careful.

## Batch 1 additions

- **Backup (`js/store.js`, `js/ui.js`, `js/app.js`)**: Home-la `Export JSON` / `Import JSON`. Export `ZY.db`-a JSON file-a download pannum. Import `validateBackup()` check panni, themed confirm sheet-ku appadi replace pannum; invalid file-a irundha current data maathadhu.
- **Save warning (`js/store.js`, `js/ui.js`, `index.html`)**: `save()` fail aanaal `#saveBanner` kanpikkum + toast varum; next successful save-la banner poidum. Export backup appadiye work pannum.
- **Confirm sheet (`js/ui.js`)**: Native `confirm()` muriyadhu; ellam delete / invalid-backup / restore alerts `ZI.confirmSheet()` bottom-sheet-la varum.
- **Form validation (`js/ui.js`, `js/views/home-detail.js`, `js/app.js`)**: Negative / empty numeric fields block aagum. Discount subtotal-ku adhigam irundha toast warn pannum, silent clamp panna maattom (`onSave` false return panna sheet open-eyae irukkum).
- **Client Sheet (`js/views/sheet.js`)**: Per-room subtotal-la amount + `sq ft` mattum (room area: `sq ft` main item qty, illana child parts-la oru `sq ft` measure × main qty — double count aagakoodadhu). Copy summary + `https://wa.me/?text=...` share oru same plain-text function-la irukkum; phone number store pannom.
- **Advance credit (`js/utils.js`, views)**: `ZI.credit(c) = max(0, paidTotal - netTotal)`. Credit > 0 irundha "Credit / Advance balance ₹X" kaattum, ₹0 nu clamp panna maattom.

## Constraints (maathakooda)

- No PIN / no login — direct open.
- Hierarchy: Clients → Room → Main Item → Child parts.
- Footer: Home · Payments · Client Sheet.
- Client Sheet-la per-sq-ft / per-unit material rate kaattakoodadhu; per-room subtotal-la amount + sq ft mattum.
- Discount amount-only (never %, never the word "Discount" on the sheet), soft wording: "✦ With our compliments".
- Light + dark themes; dark aurora teal/violet glow; phone-first compact UI; emojis icon-a use pannakoodadhu (SVG mattum).
- Sample data fictional mattum; real names / phone / personal financial data add pannakoodadhu.
