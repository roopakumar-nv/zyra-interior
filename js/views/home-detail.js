/* Home (client detail): hierarchy Clients -> Room -> Main Item -> Child parts.
   Rate fields work-side mattum; client sheet-la idhu varadhu. */
(function (ZI) {
  ZI.views = ZI.views || {};

  ZI.views.renderDetail = function () {
    const c = ZI.currentClient();
    if (!c) { ZI.state.detailOpen = false; return ZI.views.renderHomeList(); }
    const ICON = ZI.ICON, esc = ZI.esc, money = ZI.money;
    const net = ZI.netTotal(c), paid = ZI.paidTotal(c), bal = ZI.balance(c), credit = ZI.credit(c);
    const roomsHtml = c.rooms.length ? c.rooms.map(r => `
      <div class="room">
        <div class="room-head">${ICON.room}<b>${esc(r.name)}</b>
          <button class="mini" data-add-item="${r.id}">${ICON.plus}Item</button>
          <button class="mini" data-edit-room="${r.id}" aria-label="Edit room">${ICON.edit}</button>
          <button class="mini" data-del-room="${r.id}" aria-label="Delete room">${ICON.trash}</button>
        </div>
        <div class="room-body">
          ${r.items.length ? r.items.map(i => `
            <div class="item">
              <div class="item-head">
                <div class="info"><b>${esc(i.name)}</b>
                  <div class="meta">${esc(i.qty || 0)} ${esc(i.unit || '')}${i.children.length ? ` · ${i.children.length} child parts` : ` · ${money(i.rate)} / ${esc(i.unit || 'unit')}`}</div>
                </div>
                <div class="amt mono">${money(ZI.itemTotal(i))}</div>
              </div>
              ${i.children.length ? `<div class="parts">${i.children.map(p => `
                <div class="part">
                  <span class="pname">${esc(p.name)}</span>
                  <span class="pmeta">${esc(p.qty)} ${esc(p.unit)} × ${money(p.rate)}</span>
                  <span class="pamt mono">${money(ZI.lineTotal(p))}</span>
                  <button data-del-part="${i.id}|${p.id}" aria-label="Delete part">${ICON.trash}</button>
                </div>`).join('')}</div>` : ''}
              <div class="item-actions">
                <button class="mini" data-add-part="${i.id}">${ICON.part}Child part</button>
                <button class="mini" data-edit-item="${i.id}">${ICON.edit}Edit</button>
                <button class="mini" data-del-item="${i.id}">${ICON.trash}Delete</button>
              </div>
            </div>`).join('') : `<div class="empty" style="padding:16px 6px">No items in this room yet.</div>`}
        </div>
      </div>`).join('') : `<div class="card empty">${ICON.empty}No rooms yet.<br>Add a room, then main items and child parts.</div>`;

    document.getElementById('home-detail').innerHTML = `
      <button class="back" id="backList">${ICON.back}All clients</button>
      <div class="page-head"><div><div class="eyebrow">Client Estimate</div><h1>${esc(c.name)}</h1>
        <p>${esc(c.site || 'Site not set')} · ${esc(c.date || '')}</p></div>
        <button class="icon-btn" id="editClientBtn" aria-label="Edit client">${ICON.edit}</button></div>
      <div class="summary-grid">
        <div class="s"><span>Estimate</span><b class="mono">${money(net)}</b></div>
        <div class="s"><span>Paid</span><b class="mono">${money(paid)}</b></div>
        <div class="s"><span>${credit > 0 ? 'Credit / Advance balance' : 'Balance'}</span><b class="mono">${money(credit > 0 ? credit : bal)}</b></div>
      </div>
      <div class="row" style="gap:8px">
        <button class="btn btn-ghost btn-sm" id="goPayments">${ICON.pay}Record payment</button>
        <button class="btn btn-ghost btn-sm" id="goSheet">${ICON.print}Client sheet</button>
      </div>
      <div class="sec-head"><h2>Rooms (${c.rooms.length})</h2>
        <button class="btn btn-primary btn-sm" id="addRoomBtn">${ICON.plus}Room</button></div>
      ${roomsHtml}`;

    document.getElementById('backList').onclick = () => { ZI.state.detailOpen = false; ZI.render(); };
    document.getElementById('editClientBtn').onclick = () => ZI.views.editClient(c);
    document.getElementById('goPayments').onclick = () => ZI.switchTab('payments');
    document.getElementById('goSheet').onclick = () => ZI.switchTab('sheet');
    document.getElementById('addRoomBtn').onclick = () => ZI.modalForm({
      title:'Add room', sub:c.name, fields:[{ key:'name', label:'Room name', placeholder:'e.g. Living Room', required:true }],
      onSave:d => c.rooms.push({ id:ZI.uid(), name:d.name.trim(), items:[] }),
      onDelete:null
    });
    document.querySelectorAll('[data-edit-room]').forEach(b => b.onclick = () => {
      const r = c.rooms.find(x => x.id === b.dataset.editRoom);
      ZI.modalForm({ title:'Edit room', fields:[{ key:'name', label:'Room name', value:r.name, required:true }],
        onSave:d => r.name = d.name.trim() });
    });
    document.querySelectorAll('[data-del-room]').forEach(b => b.onclick = () => {
      ZI.confirmSheet({ title:'Delete room?', message:'This room and all its items will be removed.',
        onConfirm: () => { c.rooms = c.rooms.filter(x => x.id !== b.dataset.delRoom); ZI.save(); ZI.render(); } });
    });
    document.querySelectorAll('[data-add-item]').forEach(b => b.onclick = () => {
      const r = c.rooms.find(x => x.id === b.dataset.addItem);
      ZI.modalForm({ title:'Add main item', sub:r.name,
        fields:[
          { key:'name', label:'Main item', placeholder:'e.g. Sliding Window', required:true, full:true },
          { key:'qty', label:'Quantity', type:'number', step:'0.01', min:'0', value:1 },
          { key:'unit', label:'Unit', type:'select', options:ZI.ITEM_UNITS, value:'nos' },
          { key:'rate', label:'Rate per unit (internal)', type:'number', step:'0.01', min:'0', value:0, full:true,
            hint:'Used only when no child parts are added. Not shown on the client sheet.' }
        ],
        onSave:d => r.items.push({ id:ZI.uid(), name:d.name.trim(), qty:+d.qty||0, unit:d.unit, rate:+d.rate||0, children:[] })
      });
    });
    document.querySelectorAll('[data-edit-item]').forEach(b => b.onclick = () => {
      const found = ZI.findItem(c, b.dataset.editItem); if (!found) return;
      const i = found.item;
      ZI.modalForm({ title:'Edit main item', sub:found.room.name,
        fields:[
          { key:'name', label:'Main item', value:i.name, required:true, full:true },
          { key:'qty', label:'Quantity', type:'number', step:'0.01', min:'0', value:i.qty },
          { key:'unit', label:'Unit', type:'select', options:ZI.ITEM_UNITS, value:i.unit },
          { key:'rate', label:'Rate per unit (internal)', type:'number', step:'0.01', min:'0', value:i.rate, full:true,
            hint: i.children.length ? 'Currently calculated from child parts.' : 'Not shown on the client sheet.' }
        ],
        onSave:d => { i.name = d.name.trim(); i.qty = +d.qty||0; i.unit = d.unit; i.rate = +d.rate||0; }
      });
    });
    document.querySelectorAll('[data-del-item]').forEach(b => b.onclick = () => {
      ZI.confirmSheet({ title:'Delete main item?', message:'This item and its child parts will be removed.',
        onConfirm: () => {
          const f = ZI.findItem(c, b.dataset.delItem); if (f) f.room.items = f.room.items.filter(x => x.id !== f.item.id);
          ZI.save(); ZI.render();
        } });
    });
    document.querySelectorAll('[data-add-part]').forEach(b => b.onclick = () => {
      const f = ZI.findItem(c, b.dataset.addPart); if (!f) return;
      ZI.modalForm({ title:'Add child part', sub:`${f.room.name} · ${f.item.name}`,
        fields:[
          { key:'name', label:'Part name', placeholder:'e.g. Frame / Glass / Hardware', required:true, full:true },
          { key:'qty', label:'Quantity', type:'number', step:'0.01', min:'0', value:1 },
          { key:'unit', label:'Unit', type:'select', options:ZI.PART_UNITS, value:'sq ft' },
          { key:'rate', label:'Rate per unit (internal)', type:'number', step:'0.01', min:'0', value:0, full:true,
            hint:'Internal costing only. The client sheet shows amount, not rate.' }
        ],
        onSave:d => f.item.children.push({ id:ZI.uid(), name:d.name.trim(), qty:+d.qty||0, unit:d.unit, rate:+d.rate||0 })
      });
    });
    document.querySelectorAll('[data-del-part]').forEach(b => b.onclick = () => {
      const [itemId, partId] = b.dataset.delPart.split('|');
      const f = ZI.findItem(c, itemId); if (f) f.item.children = f.item.children.filter(p => p.id !== partId);
      ZI.save(); ZI.render();
    });
  };

  /* Client edit/delete. Discount amount-only; subtotal-ku adhigam irundha warn pannum, clamp panna maattom. */
  ZI.views.editClient = function (c) {
    ZI.modalForm({ title:'Edit client',
      fields:[
        { key:'name', label:'Client name', value:c.name, required:true, full:true },
        { key:'site', label:'Site / location', value:c.site || '', full:true },
        { key:'date', label:'Date', type:'date', value:c.date || ZI.today() },
        { key:'discount', label:'Discount (amount, ₹)', type:'number', step:'0.01', min:'0', value:c.discount || 0,
          hint:'Amount only. Shown as a courtesy on the client sheet.' }
      ],
      onSave:d => {
        const disc = +d.discount || 0;
        if (disc > ZI.subTotal(c)) { ZI.toast('Discount amount is more than the estimate total.'); return false; }
        c.name = d.name.trim(); c.site = d.site.trim(); c.date = d.date; c.discount = disc;
      },
      onDelete: () => { ZI.db.clients = ZI.db.clients.filter(x => x.id !== c.id); ZI.db.selected = ZI.db.clients[0]?.id || null; ZI.state.detailOpen = false; },
      deleteMessage:`Delete "${c.name}" and all its rooms, items and payments?`
    });
  };
})(window.ZI = window.ZI || {});
