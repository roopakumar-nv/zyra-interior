/* Payments tab: clientwise payment history, add/delete, balance summary. */
(function (ZI) {
  ZI.views = ZI.views || {};

  ZI.views.renderPayments = function () {
    const c = ZI.currentClient(), ICON = ZI.ICON, esc = ZI.esc, money = ZI.money;
    if (!ZI.db.clients.length){
      document.getElementById('payments-body').innerHTML = `<div class="card empty">${ICON.empty}Add a client first to record payments.</div>`;
      return;
    }
    const net = ZI.netTotal(c), paid = ZI.paidTotal(c), bal = ZI.balance(c), credit = ZI.credit(c);
    document.getElementById('payments-body').innerHTML = `${ZI.clientPicker()}
      <div class="summary-grid">
        <div class="s"><span>Net</span><b class="mono">${money(net)}</b></div>
        <div class="s"><span>Received</span><b class="mono">${money(paid)}</b></div>
        <div class="s"><span>${credit > 0 ? 'Credit / Advance balance' : 'Balance'}</span><b class="mono">${money(credit > 0 ? credit : bal)}</b></div>
      </div>
      <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px">
        <b style="font-size:14px">Payment history</b>
        <button class="btn btn-primary btn-sm" id="addPayBtn">${ICON.plus}Add</button></div>
        ${c.payments.length ? c.payments.slice().reverse().map(p => `
          <div class="pay"><div class="dot">${ICON.pay}</div>
            <div class="grow"><b>${money(p.amount)}</b><div class="sub">${esc(p.date)} · ${esc(p.mode)}${p.note ? ' · ' + esc(p.note) : ''}</div></div>
            <button class="mini" data-del-pay="${p.id}" aria-label="Delete payment">${ICON.trash}</button>
          </div>`).join('') : `<div class="empty" style="padding:20px 8px">No payments recorded.</div>`}
      </div>`;
    ZI.bindPicker();
    document.getElementById('addPayBtn').onclick = () => ZI.modalForm({
      title:'Record payment', sub:c.name,
      fields:[
        { key:'amount', label:'Amount (₹)', type:'number', step:'0.01', min:'0', required:true },
        { key:'date', label:'Date', type:'date', value:ZI.today() },
        { key:'mode', label:'Mode', type:'select', options:ZI.PAY_MODES, value:'UPI', full:true },
        { key:'note', label:'Note', placeholder:'e.g. Advance', full:true }
      ],
      onSave:d => c.payments.push({ id:ZI.uid(), amount:+d.amount||0, date:d.date, mode:d.mode, note:(d.note||'').trim() })
    });
    document.querySelectorAll('[data-del-pay]').forEach(b => b.onclick = () => {
      ZI.confirmSheet({ title:'Delete payment?', message:'This payment record will be removed.',
        onConfirm: () => { c.payments = c.payments.filter(p => p.id !== b.dataset.delPay); ZI.save(); ZI.render(); } });
    });
  };
})(window.ZI = window.ZI || {});
