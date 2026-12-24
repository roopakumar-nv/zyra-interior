/* Store: single state object + localStorage load/save.
   Puthu backend illa; browser storage mattum. Data clear panna entries poidum,
   adhunaal export/import backup support irukku. */
(function (ZI) {
  let db;
  try { db = JSON.parse(localStorage.getItem(ZI.KEY)) || ZI.seed(); } catch { db = ZI.seed(); }
  if (!db.clients || !Array.isArray(db.clients)) db = ZI.seed();

  ZI.db = db;
  ZI.state = { activeTab:'home', detailOpen:false, searchTerm:'' };
  ZI.saveErrorShown = false;

  /* Save fail aanaal silent-a vizha vidakoodadhu: banner + toast kanpikkum. */
  ZI.save = function () {
    try {
      localStorage.setItem(ZI.KEY, JSON.stringify(ZI.db));
      ZI.saveErrorShown = false;
      if (ZI.clearSaveError) ZI.clearSaveError();
      return true;
    } catch {
      if (!ZI.saveErrorShown) {
        ZI.saveErrorShown = true;
        if (ZI.showSaveError) ZI.showSaveError();
      }
      return false;
    }
  };

  ZI.getClient = function (id) { return ZI.db.clients.find(c => c.id === id); };
  ZI.currentClient = function () { return ZI.getClient(ZI.db.selected) || ZI.db.clients[0] || null; };

  /* Room + Main Item find panna helper (detail actions-ku use aagum). */
  ZI.findItem = function (c, itemId) {
    for (const r of c.rooms) {
      const i = r.items.find(x => x.id === itemId);
      if (i) return { room:r, item:i };
    }
    return null;
  };

  /* Backup validate: theriyaadha / corrupt file-la currently irukkura data mAathakoodadhu.
     Error string return pannum; valid-a irundha null. */
  ZI.validateBackup = function (data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return 'File is not a valid backup.';
    if (!Array.isArray(data.clients)) return 'Backup has no clients list.';
    for (const c of data.clients) {
      if (!c || typeof c !== 'object' || typeof c.id !== 'string' || typeof c.name !== 'string')
        return 'A client entry is incomplete.';
      if (!Array.isArray(c.rooms) || !Array.isArray(c.payments))
        return `Rooms or payments are missing for "${c.name}".`;
      for (const r of c.rooms) {
        if (!r || typeof r.id !== 'string' || typeof r.name !== 'string' || !Array.isArray(r.items))
          return 'A room entry is incomplete.';
        for (const i of r.items) {
          if (!i || typeof i.id !== 'string' || typeof i.name !== 'string' || !Array.isArray(i.children))
            return 'An item entry is incomplete.';
          for (const p of i.children)
            if (!p || typeof p.id !== 'string' || typeof p.name !== 'string')
              return 'A child part entry is incomplete.';
        }
      }
      for (const p of c.payments)
        if (!p || typeof p.id !== 'string' || !Number.isFinite(+p.amount))
          return 'A payment entry is incomplete.';
    }
    return null;
  };

  /* Valid backup-a app state-la load panni save pannum. Optional fields-ku defaults. */
  ZI.applyBackup = function (data) {
    ZI.db = {
      theme: data.theme === 'light' ? 'light' : 'dark',
      selected: data.selected || data.clients[0]?.id || null,
      clients: data.clients.map(c => ({
        id:c.id, name:c.name, site:c.site || '', date:c.date || ZI.today(), discount:+c.discount || 0,
        rooms: c.rooms.map(r => ({
          id:r.id, name:r.name,
          items: r.items.map(i => ({
            id:i.id, name:i.name, qty:+i.qty || 0, unit:i.unit || 'nos', rate:+i.rate || 0,
            children: i.children.map(p => ({
              id:p.id, name:p.name, qty:+p.qty || 0, unit:p.unit || 'sq ft', rate:+p.rate || 0
            }))
          }))
        })),
        payments: c.payments.map(p => ({
          id:p.id, date:p.date || ZI.today(), amount:+p.amount || 0, mode:p.mode || 'UPI', note:p.note || ''
        }))
      }))
    };
    ZI.state.detailOpen = false;
    ZI.state.searchTerm = '';
    ZI.save();
    ZI.render();
  };
})(window.ZI = window.ZI || {});
