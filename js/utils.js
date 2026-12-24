/* Utils: formatting + calculation. Ellam pure functions, UI-ku puriyaadhu.
   Important: rate / per-unit values inga use aagum, aana client sheet-la kaattadhu illai. */
(function (ZI) {
  ZI.uid = () => Math.random().toString(36).slice(2,9);
  ZI.money = n => '₹' + Math.round(n || 0).toLocaleString('en-IN');
  ZI.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  ZI.initials = n => (n || 'C').trim().split(/\s+/).slice(0,2).map(w => w[0]).join('').toUpperCase();
  ZI.today = () => new Date().toISOString().slice(0,10);

  /* Child part line = qty × rate. */
  ZI.lineTotal = l => (+l.qty || 0) * (+l.rate || 0);

  /* Main item: child parts irundha sum(child parts), illana qty × own rate. */
  ZI.itemTotal = i => i.children.length ? i.children.reduce((s,c) => s + ZI.lineTotal(c), 0) : ZI.lineTotal(i);

  /* Client-level totals. Discount amount-only; balance never negative. */
  ZI.subTotal  = c => c.rooms.reduce((s,r) => s + r.items.reduce((t,i) => t + ZI.itemTotal(i), 0), 0);
  ZI.netTotal  = c => Math.max(0, ZI.subTotal(c) - (+c.discount || 0));
  ZI.paidTotal = c => c.payments.reduce((s,p) => s + (+p.amount || 0), 0);
  ZI.balance   = c => Math.max(0, ZI.netTotal(c) - ZI.paidTotal(c));
  /* Payments net-ku adhigam irundha adhigam thogai credit / advance balance-a kaattum. */
  ZI.credit    = c => Math.max(0, ZI.paidTotal(c) - ZI.netTotal(c));
})(window.ZI = window.ZI || {});
