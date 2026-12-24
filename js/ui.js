/* Shared UI: theme, toast, save warning, bottom-sheet form, confirm sheet, backup.
   modalForm / confirmSheet oru common bottom-sheet pattern-la irukkum. */
(function (ZI) {
  ZI.toast = function (msg, ms = 1900) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(ZI.toast._t); ZI.toast._t = setTimeout(() => el.classList.remove('on'), ms);
  };

  ZI.showSaveError = function () {
    const b = document.getElementById('saveBanner');
    if (b) b.classList.add('on');
    ZI.toast('Save failed. Export a backup to keep your data safe.', 5000);
  };
  ZI.clearSaveError = function () {
    const b = document.getElementById('saveBanner');
    if (b) b.classList.remove('on');
  };

  ZI.applyTheme = function () {
    document.documentElement.dataset.theme = ZI.db.theme || 'dark';
    document.getElementById('themeBtn').innerHTML = ZI.db.theme === 'light' ? ZI.ICON.moon : ZI.ICON.sun;
    document.getElementById('themeBtn').classList.toggle('on', ZI.db.theme === 'light');
  };

  /* Numeric fields: empty/negative/NaN block pannum; required empty-um block pannum. */
  ZI.validateForm = function (fields, data) {
    for (const f of fields) {
      if (f.type !== 'number') continue;
      const raw = String(data[f.key] ?? '').trim();
      if (raw === '' && !f.required) continue;
      const n = Number(raw);
      if (raw === '' || !Number.isFinite(n)) return `Enter a number for "${f.label}".`;
      if (n < 0) return `Enter 0 or more for "${f.label}".`;
    }
    return null;
  };

  /* Themed delete / info confirmation (native confirm() use panna maattom). */
  ZI.confirmSheet = function ({ title, message, confirmLabel='Delete', tone='danger', onConfirm }) {
    const mask = document.getElementById('mask'), box = document.getElementById('modal');
    box.innerHTML = `<div class="grab"></div><h2>${ZI.esc(title)}</h2><div class="msub">${ZI.esc(message)}</div>
      <div class="modal-actions">
        <button type="button" class="btn btn-ghost" id="ccancel">Cancel</button>
        <button type="button" class="btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}" id="cok">${ZI.esc(confirmLabel)}</button>
      </div>`;
    if (tone === 'info') document.getElementById('ccancel').style.display = 'none';
    mask.classList.add('on');
    const close = () => mask.classList.remove('on');
    document.getElementById('ccancel').onclick = close;
    mask.onclick = e => { if (e.target === mask) close(); };
    document.getElementById('cok').onclick = () => { close(); if (onConfirm) onConfirm(); };
  };

  /* Generic bottom-sheet form:
     fields = [{ key, label, type, value, options, full, step, min, required, placeholder, hint }].
     onSave(data) returns false if it showed its own validation error -> keep sheet open. */
  ZI.modalForm = function ({ title, sub='', fields, onSave, onDelete, deleteMessage }) {
    const mask = document.getElementById('mask'), box = document.getElementById('modal');
    box.innerHTML = `<div class="grab"></div><h2>${ZI.esc(title)}</h2>${sub ? `<div class="msub">${ZI.esc(sub)}</div>` : ''}
      <form id="mform"><div class="form-grid">${fields.map(f => `
        <div class="field ${f.full ? 'full' : ''}">
          <label for="f_${f.key}">${ZI.esc(f.label)}</label>
          ${f.type === 'select'
            ? `<select id="f_${f.key}" name="${f.key}">${f.options.map(o => `<option value="${ZI.esc(o)}" ${String(f.value) === String(o) ? 'selected' : ''}>${ZI.esc(o)}</option>`).join('')}</select>`
            : `<input id="f_${f.key}" name="${f.key}" type="${f.type || 'text'}" ${f.step ? `step="${f.step}"` : ''} ${f.min !== undefined ? `min="${f.min}"` : ''} value="${ZI.esc(f.value ?? '')}" ${f.placeholder ? `placeholder="${ZI.esc(f.placeholder)}"` : ''} ${f.required ? 'required' : ''}>`}
          ${f.hint ? `<div class="hint">${ZI.esc(f.hint)}</div>` : ''}
        </div>`).join('')}</div>
        <div class="modal-actions">
          ${onDelete ? `<button type="button" class="btn btn-danger btn-sm" id="mdel">Delete</button>` : ''}
          <button type="button" class="btn btn-ghost" id="mcancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Save</button>
        </div></form>`;
    mask.classList.add('on');
    const close = () => mask.classList.remove('on');
    document.getElementById('mcancel').onclick = close;
    mask.onclick = e => { if (e.target === mask) close(); };
    if (onDelete) document.getElementById('mdel').onclick = () => {
      close();
      ZI.confirmSheet({
        title:'Delete entry?',
        message: deleteMessage || 'This cannot be undone.',
        onConfirm: () => { onDelete(); ZI.render(); }
      });
    };
    document.getElementById('mform').onsubmit = e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target).entries());
      const err = ZI.validateForm(fields, data);
      if (err) { ZI.toast(err); return; }
      if (onSave(data) === false) return;
      close(); ZI.render();
    };
    const first = box.querySelector('input,select');
    if (first) setTimeout(() => first.focus(), 60);
  };

  /* Payments / Client Sheet-la client switch panna picker. */
  ZI.clientPicker = function () {
    return `<div class="picker"><select id="clientPick" aria-label="Select client">${ZI.db.clients.map(c => `<option value="${c.id}" ${c.id === ZI.db.selected ? 'selected' : ''}>${ZI.esc(c.name)}</option>`).join('')}</select></div>`;
  };
  ZI.bindPicker = function () {
    const sel = document.getElementById('clientPick');
    if (sel) sel.onchange = () => { ZI.db.selected = sel.value; ZI.save(); ZI.render(); };
  };

  /* Backup: whole db-a JSON file-a download pannum (no server, no phone number). */
  ZI.exportBackup = function () {
    const blob = new Blob([JSON.stringify(ZI.db, null, 2)], { type:'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zyra-interior-backup-' + ZI.today() + '.json';
    document.body.appendChild(a);
    a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    ZI.toast('Backup downloaded');
  };

  /* Import: validate panni, confirm panni, app data-a replace pannum.
     Invalid file-a irundha current data appadiye irukkum. */
  ZI.importBackupFile = function (file) {
    if (!file) return;
    const reader = new FileReader();
    const invalid = msg => ZI.confirmSheet({
      title:'Invalid backup', message: msg + ' Your current data was not changed.',
      confirmLabel:'Close', tone:'info'
    });
    reader.onload = () => {
      let data;
      try { data = JSON.parse(String(reader.result)); }
      catch { invalid('The selected file is not readable JSON.'); return; }
      const err = ZI.validateBackup(data);
      if (err) { invalid(err); return; }
      ZI.confirmSheet({
        title:'Restore backup?',
        message:`This replaces current data with ${data.clients.length} client(s) from the backup.`,
        confirmLabel:'Restore', tone:'info',
        onConfirm: () => { ZI.applyBackup(data); ZI.toast('Backup restored'); }
      });
    };
    reader.onerror = () => invalid('The file could not be read.');
    reader.readAsText(file);
  };
})(window.ZI = window.ZI || {});
