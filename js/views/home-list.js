/* Home (client list): totals, search, client cards.
   Card-ah click panna detail view open aagum. */
(function (ZI) {
  ZI.views = ZI.views || {};

  ZI.views.renderHomeList = function () {
    const db = ZI.db;
    const totalEst = db.clients.reduce((s,c) => s + ZI.netTotal(c), 0);
    const totalPaid = db.clients.reduce((s,c) => s + ZI.paidTotal(c), 0);
    const totalBal = db.clients.reduce((s,c) => s + ZI.balance(c), 0);
    document.getElementById('stats').innerHTML = `
      <div class="stat"><span>Clients</span><b>${db.clients.length}</b></div>
      <div class="stat"><span>Estimate Value</span><b>${ZI.money(totalEst)}</b></div>
      <div class="stat"><span>Collected</span><b>${ZI.money(totalPaid)}</b></div>
      <div class="stat"><span>Balance Due</span><b>${ZI.money(totalBal)}</b></div>`;
    const q = ZI.state.searchTerm.trim().toLowerCase();
    const list = db.clients.filter(c => !q || (c.name + ' ' + (c.site||'')).toLowerCase().includes(q));
    document.getElementById('clientList').innerHTML = list.length ? list.map(c => {
      const net = ZI.netTotal(c), paid = ZI.paidTotal(c), bal = ZI.balance(c), credit = ZI.credit(c);
      const pct = net ? Math.min(100, Math.round(paid / net * 100)) : 0;
      return `<button class="card client-card" data-client="${c.id}">
        <div class="top"><div class="avatar">${ZI.esc(ZI.initials(c.name))}</div>
          <div class="grow"><h3>${ZI.esc(c.name)}</h3><div class="sub">${ZI.esc(c.site || 'Site not set')} · ${ZI.esc(c.date || '')}</div></div>
          <span class="tag ${bal === 0 && net > 0 ? 'green' : 'teal'}">${bal === 0 && net > 0 ? 'Settled' : 'Active'}</span>
        </div>
        <div class="totals"><span class="muted">Estimate <b class="mono" style="color:var(--text)">${ZI.money(net)}</b></span>
          <span class="muted">${credit > 0 ? `Credit / Advance balance <b class="mono">${ZI.money(credit)}</b>` : `Balance <b class="mono">${ZI.money(bal)}</b>`}</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
      </button>`;
    }).join('') : `<div class="card empty">${ZI.ICON.empty}No clients found.<br>Add a client to start an estimate.</div>`;
    document.querySelectorAll('[data-client]').forEach(btn => btn.onclick = () => {
      ZI.db.selected = btn.dataset.client; ZI.state.detailOpen = true; ZI.save(); ZI.render();
    });
  };
})(window.ZI = window.ZI || {});
