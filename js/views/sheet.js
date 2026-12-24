/* Client Sheet: shareable / print-ready summary.
   KEEP: per-unit / per-sq-ft material rate inga kaattadhu illai; amount + room area mattum.
   Discount amount-only, soft wording: "With our compliments". */
(function (ZI) {
  ZI.views = ZI.views || {};

  /* Room area: sq ft main item-ku qty, illana child parts-la oru sq ft measure × main qty.
     Double counting aagakoodadhu, adhunaal largest sq ft part mattum edukkum. */
  function roomArea(r) {
    const area = r.items.reduce((sum, i) => {
      if (i.unit === 'sq ft') return sum + (+i.qty || 0);
      const parts = i.children.filter(p => p.unit === 'sq ft');
      if (parts.length) return sum + Math.max(...parts.map(p => +p.qty || 0)) * (+i.qty || 1);
      return sum;
    }, 0);
    return Math.round(area * 100) / 100;
  }
  function roomSubtotal(r) { return r.items.reduce((s, i) => s + ZI.itemTotal(i), 0); }

  /* Copy + WhatsApp share-ku oru same plain-text summary. Rates inga-um illa. */
  function sheetText(c, sub, disc, net, paid, bal, credit) {
    const money = ZI.money;
    const lines = [`ZYRA — Client Sheet`, `${c.name}`, `${c.site || ''}`, ''];
    c.rooms.forEach(r => {
      lines.push(r.name.toUpperCase());
      r.items.forEach(i => {
        lines.push(`  ${i.name} (${i.qty} ${i.unit}) — ${money(ZI.itemTotal(i))}`);
        i.children.forEach(p => lines.push(`    ${p.name} (${p.qty} ${p.unit}) — ${money(ZI.lineTotal(p))}`));
      });
      const area = roomArea(r);
      lines.push(`  Room subtotal: ${area > 0 ? `${area} sq ft · ` : ''}${money(roomSubtotal(r))}`);
      lines.push('');
    });
    lines.push(`Subtotal: ${money(sub)}`);
    if (disc > 0) lines.push(`✦ With our compliments: -${money(disc)}`);
    lines.push(`Net Amount: ${money(net)}`);
    if (paid > 0) {
      lines.push(`Payments received: ${money(paid)}`);
      lines.push(credit > 0 ? `Credit / Advance balance: ${money(credit)}` : `Balance Due: ${money(bal)}`);
    }
    return lines.join('\n');
  }

  ZI.views.renderSheet = function () {
    const c = ZI.currentClient(), esc = ZI.esc, money = ZI.money;
    if (!c){ document.getElementById('sheet-body').innerHTML = `<div class="card empty">Add a client to create a sheet.</div>`; return; }
    const sub = ZI.subTotal(c), disc = Math.min(+c.discount||0, sub), net = Math.max(0, sub - disc);
    const paid = ZI.paidTotal(c), bal = Math.max(0, net - paid), credit = ZI.credit(c);
    const text = sheetText(c, sub, disc, net, paid, bal, credit);

    document.getElementById('sheet-body').innerHTML = `${ZI.clientPicker()}
      <div class="sheet" id="printSheet">
        <div class="s-brand">ZYRA</div>
        <h1>${esc(c.name)}</h1>
        <div class="s-meta">${esc(c.site || 'Site not set')}<br>Date: ${esc(c.date || ZI.today())}</div>
        ${c.rooms.length ? c.rooms.map(r => {
          const area = roomArea(r);
          return `<div class="s-sec">
            <div class="s-room">${esc(r.name)}</div>
            ${r.items.length ? r.items.map(i => `<div class="s-item">
              <div class="s-line"><span class="n"><b>${esc(i.name)}</b></span>
                <span class="q">${esc(i.qty)} ${esc(i.unit)}</span><span class="a">${money(ZI.itemTotal(i))}</span></div>
              ${i.children.map(p => `<div class="s-line s-child"><span class="n">${esc(p.name)}</span>
                <span class="q">${esc(p.qty)} ${esc(p.unit)}</span><span class="a">${money(ZI.lineTotal(p))}</span></div>`).join('')}
            </div>`).join('') : `<div class="s-line muted">No items listed</div>`}
            <div class="s-room-sub"><span>Room subtotal</span>${area > 0 ? `<span class="area">${area} sq ft</span>` : ''}<span>${money(roomSubtotal(r))}</span></div>
          </div>`;
        }).join('') : `<div class="s-sec muted">No items listed yet.</div>`}
        <div class="s-total">
          <div class="t-row"><span>Subtotal</span><span>${money(sub)}</span></div>
          ${disc > 0 ? `<div class="t-row"><span>✦ With our compliments</span><span>− ${money(disc)}</span></div>` : ''}
          <div class="t-row net"><span>Net Amount</span><span>${money(net)}</span></div>
          ${paid > 0 ? `<div class="t-row"><span>Payments received</span><span>− ${money(paid)}</span></div>
            ${credit > 0
              ? `<div class="t-row"><span>Credit / Advance balance</span><span><b>${money(credit)}</b></span></div>`
              : `<div class="t-row"><span>Balance Due</span><span><b>${money(bal)}</b></span></div>`}` : ''}
        </div>
        <div class="s-note">Estimated amounts for the scope listed above. Final measurement may vary.</div>
      </div>
      <div class="sheet-actions no-print">
        <button class="btn btn-primary" id="printBtn">${ZI.ICON.print}Print / Save PDF</button>
        <button class="btn btn-ghost" id="copyBtn">Copy summary</button>
        <button class="btn btn-ghost" id="whatsappBtn">${ZI.ICON.chat}Share on WhatsApp</button>
      </div>`;
    ZI.bindPicker();
    document.getElementById('printBtn').onclick = () => window.print();
    document.getElementById('copyBtn').onclick = async () => {
      try { await navigator.clipboard.writeText(text); ZI.toast('Summary copied'); }
      catch { ZI.toast('Copy not available here'); }
    };
    /* wa.me without a number lets the person pick the contact in WhatsApp. */
    document.getElementById('whatsappBtn').onclick = () => {
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
    };
  };
})(window.ZI = window.ZI || {});
