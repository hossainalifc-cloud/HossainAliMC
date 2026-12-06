/* Add / edit / delete / reorder lists (payment methods, tools) and "Upload" buttons beside image fields. */
export function createListEditor({esc, collect, upload, confirmModal}) {
  return function mount(selector, getList, opts) {
    const box = document.querySelector(selector); if (!box) return;
    const draw = () => {
      const list = getList();
      box.innerHTML = list.map((item, i) => `<div class="panel-card" data-i="${i}"><h2>${esc(opts.title)} ${i + 1}: ${esc(item.name || item.title || item.value || item.text || '')}</h2><div class="form-grid">${opts.fields.map(([k, label, type = 'text', options]) => type === 'select'
        ? `<div class="field"><label>${esc(label)}</label><select data-k="${k}">${options.map(([v, t]) => `<option value="${esc(v)}" ${v === item[k] ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`
        : type === 'lines' ? `<div class="field full"><label>${esc(label)}</label><textarea data-k="${k}" data-lines>${esc((item[k] || []).join('\n'))}</textarea></div>`
        : type === 'checkbox'
        ? `<div class="field"><div class="check-row"><input type="checkbox" data-k="${k}" ${item[k] !== false ? 'checked' : ''}><label>${esc(label)}</label></div></div>`
        : `<div class="field ${type === 'textarea' ? 'full' : ''}"><label>${esc(label)}</label>${type === 'textarea' ? `<textarea data-k="${k}">${esc(item[k])}</textarea>` : `<input type="${type}" data-k="${k}" value="${esc(item[k])}">`}</div>`).join('')}</div><div class="save-row"><button type="button" class="btn secondary" data-act="up">Move Up</button><button type="button" class="btn secondary" data-act="down">Move Down</button><button type="button" class="btn danger" data-act="del">Delete</button></div></div>`).join('') + `<button type="button" class="btn ghost" data-act="add">${esc(opts.add)}</button>`;
    };
    const write = el => {
      const card = el.closest('[data-i]'); if (!card || !el.dataset.k) return;
      getList()[Number(card.dataset.i)][el.dataset.k] = el.type === 'checkbox' ? el.checked : el.hasAttribute('data-lines') ? el.value.split('\n').map(x => x.trim()).filter(Boolean) : el.value;
    };
    box.addEventListener('input', e => write(e.target));
    box.addEventListener('change', e => write(e.target));
    box.addEventListener('click', async e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const list = getList(), i = Number(b.closest('[data-i]')?.dataset.i), act = b.dataset.act;
      collect();
      if (act === 'add') list.push(opts.blank());
      if (act === 'del') { if (!await confirmModal({title: 'Delete this item?', text: 'It is removed when you save and publish.'})) return; list.splice(i, 1); }
      const j = act === 'up' ? i - 1 : act === 'down' ? i + 1 : -1;
      if (j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]];
      draw();
    });
    draw();
  };
}

const IMAGE_FIELD = /(image|logo|photo|thumbnail|icon image).*url|^(imageUrl|logoUrl|iconUrl|featuredImage|aboutImage)$/i;
export function attachUploaders(root, {upload, notice}) {
  const add = () => root.querySelectorAll('input[data-path],input[data-field],input[data-k]').forEach(input => {
    if (input.dataset.up || input.type === 'checkbox' || input.type === 'color' || input.type === 'number') return;
    const key = input.dataset.field || input.dataset.k || input.dataset.path.split('.').pop();
    const label = input.closest('.field')?.querySelector('label')?.textContent || '';
    if (!IMAGE_FIELD.test(key) && !IMAGE_FIELD.test(label)) return;
    input.dataset.up = '1';
    const wrap = document.createElement('div'); wrap.className = 'img-up';
    const preview = document.createElement('img'); preview.alt = '';
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn secondary'; btn.textContent = 'Upload / change photo';
    const clear = document.createElement('button'); clear.type = 'button'; clear.className = 'btn danger'; clear.textContent = 'Remove';
    const show = () => { preview.hidden = !input.value; if (input.value) preview.src = input.value; };
    const set = v => { input.value = v; input.dispatchEvent(new Event('input', {bubbles: true})); show(); };
    btn.onclick = () => {
      const file = document.createElement('input'); file.type = 'file'; file.accept = 'image/png,image/jpeg,image/webp';
      file.onchange = async () => {
        const f = file.files[0]; if (!f) return;
        if (f.size > 8 * 1024 * 1024) return notice('Please choose an image under 8 MB.', true);
        btn.disabled = true; btn.textContent = 'Uploading…';
        try { set(await upload(f)); notice('Photo added. Click Save, then Publish.'); } catch (e) { notice(e.message, true); }
        btn.disabled = false; btn.textContent = 'Upload / change photo';
      };
      file.click();
    };
    clear.onclick = () => set('');
    input.addEventListener('change', show);
    wrap.append(preview, btn, clear); input.after(wrap); show();
  });
  new MutationObserver(add).observe(root, {childList: true, subtree: true});
}
