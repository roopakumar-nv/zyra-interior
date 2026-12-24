/* App bootstrap: tab navigation, render router, initial event bindings.
   Load order (index.html-la): config -> utils -> store -> ui -> views/* -> app. */
(function (ZI) {
  ZI.switchTab = function (tab) {
    ZI.state.activeTab = tab;
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === tab));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + tab));
    ZI.render();
    window.scrollTo({ top:0, behavior:'instant' });
  };

  ZI.render = function () {
    ZI.applyTheme();
    if (ZI.state.activeTab === 'home'){
      document.getElementById('home-list').style.display = ZI.state.detailOpen ? 'none' : 'block';
      document.getElementById('home-detail').style.display = ZI.state.detailOpen ? 'block' : 'none';
      ZI.state.detailOpen ? ZI.views.renderDetail() : ZI.views.renderHomeList();
    } else if (ZI.state.activeTab === 'payments') ZI.views.renderPayments();
    else ZI.views.renderSheet();
  };

  function init() {
    document.querySelectorAll('.tab').forEach(t => t.onclick = () => ZI.switchTab(t.dataset.tab));
    document.getElementById('themeBtn').onclick = () => { ZI.db.theme = ZI.db.theme === 'light' ? 'dark' : 'light'; ZI.save(); ZI.render(); };
    document.getElementById('addClientBtn').onclick = () => ZI.modalForm({
      title:'Add client',
      fields:[
        { key:'name', label:'Client name', placeholder:'e.g. Sample Client C', required:true, full:true },
        { key:'site', label:'Site / location', placeholder:'e.g. Sample Residence', full:true },
        { key:'date', label:'Date', type:'date', value:ZI.today() },
        { key:'discount', label:'Discount (amount, ₹)', type:'number', step:'0.01', min:'0', value:0,
          hint:'Amount only. Shown as a courtesy on the client sheet.' }
      ],
      onSave:d => {
        const disc = +d.discount || 0;
        if (disc > 0) { ZI.toast('Add estimate items before applying a courtesy amount.'); return false; }
        const c = { id:ZI.uid(), name:d.name.trim(), site:(d.site||'').trim(), date:d.date, discount:disc, rooms:[], payments:[] };
        ZI.db.clients.push(c); ZI.db.selected = c.id; ZI.state.detailOpen = true; ZI.toast('Client added');
      }
    });
    document.getElementById('exportBtn').onclick = () => ZI.exportBackup();
    document.getElementById('importBtn').onclick = () => document.getElementById('importFile').click();
    document.getElementById('importFile').onchange = e => {
      const file = e.target.files && e.target.files[0];
      ZI.importBackupFile(file);
      e.target.value = '';
    };
    document.getElementById('searchInput').oninput = e => { ZI.state.searchTerm = e.target.value; ZI.views.renderHomeList(); };
    ZI.render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window.ZI = window.ZI || {});
