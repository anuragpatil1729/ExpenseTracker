(function(global){
  const $ = id => document.getElementById(id);
  function formatCurrency(n){
    return '$' + Number(n || 0).toFixed(2);
  }

  // render category legend (chips with totals and colors)
  function renderLegend(list){
    const sums = {};
    list.forEach(it=>{ sums[it.category] = (sums[it.category]||0) + Number(it.amount||0); });
    const keys = Object.keys(sums);
    const container = $('category-legend');
    if(!container) return;
    container.innerHTML = '';
    if(!keys.length) { container.innerHTML = '<div class="small">No categories yet</div>'; return; }
    keys.forEach(k=>{
      const chip = document.createElement('div'); chip.className='chip';
      const color = document.createElement('span'); color.className='color'; color.style.background = getColorForCategory(k);
      const label = document.createElement('span'); label.textContent = k + ' — ' + formatCurrency(sums[k]);
      chip.appendChild(color); chip.appendChild(label); container.appendChild(chip);
    });
  }

  // color palette for categories (keeps chart/legend consistent)
  const PALETTE = ['#2563eb','#ef4444','#f59e0b','#10b981','#8b5cf6','#06b6d4','#f97316','#7c3aed'];
  function getColorForCategory(name){
    if(!name) return PALETTE[0];
    let hash = 0; for(let i=0;i<name.length;i++) hash = (hash<<5) - hash + name.charCodeAt(i);
    return PALETTE[Math.abs(hash) % PALETTE.length];
  }

  // pagination state
  const PAGE_SIZE = 8;
  let currentPage = 1;

  function renderExpenses(list){
    const tbody = $('expenses-body');
    tbody.innerHTML = '';
    if(!list.length){
      // empty state with simple illustration
      tbody.innerHTML = `<tr><td colspan="5" class="small empty">
        <div style="display:flex;gap:12px;align-items:center">
          <svg width="72" height="48" viewBox="0 0 72 48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="72" height="48" rx="8" fill="#EFF6FF"/><path d="M16 32h40" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/></svg>
          <div><strong>No expenses yet</strong><div class="small">Use the form above or quick-add to create your first expense.</div></div>
        </div>
      </td></tr>`;
      updatePagination(0,0);
      return;
    }

    // pagination
    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if(currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage-1) * PAGE_SIZE;
    const pageItems = list.slice(start, start + PAGE_SIZE);

    pageItems.forEach(exp=>{
      const tr = document.createElement('tr');
      const tdDate = document.createElement('td'); tdDate.textContent = exp.date;
      const tdDesc = document.createElement('td'); tdDesc.innerHTML = escapeHtml(exp.description);
      const tdCat = document.createElement('td'); tdCat.textContent = exp.category;
      const tdAmt = document.createElement('td'); tdAmt.textContent = formatCurrency(exp.amount);
      tdAmt.className = Number(exp.amount) >= 0 ? 'amount-positive' : 'amount-negative';
      const tdActions = document.createElement('td');

      const btnEdit = document.createElement('button'); btnEdit.className='btn-icon'; btnEdit.title='Edit'; btnEdit.setAttribute('data-id', exp.id); btnEdit.setAttribute('aria-label','Edit expense');
      btnEdit.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 20h4l10-10-4-4L4 16v4z" stroke="#0f1724" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      const btnDel = document.createElement('button'); btnDel.className='btn-delete'; btnDel.title='Delete'; btnDel.setAttribute('data-id', exp.id); btnDel.setAttribute('aria-label','Delete expense');
      btnDel.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 6h18" stroke="#ef4444" stroke-width="1.4" stroke-linecap="round"/><path d="M8 6v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" stroke="#ef4444" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      tdActions.appendChild(btnEdit); tdActions.appendChild(btnDel);
      tr.appendChild(tdDate); tr.appendChild(tdDesc); tr.appendChild(tdCat); tr.appendChild(tdAmt); tr.appendChild(tdActions);
      tbody.appendChild(tr);
    });

    updatePagination(currentPage, Math.ceil(total / PAGE_SIZE));
  }

  function escapeHtml(s){
    return String(s||'').replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\'":"&#39;","\"":"&quot;"}[c]));
  }

  function renderSummary(list){
    const total = list.reduce((sum,x)=>sum + Number(x.amount||0), 0);
    $('total').textContent = formatCurrency(total);
    $('count').textContent = list.length;
  }

  function readForm(){
    return {
      id: $('expense-id').value || null,
      description: $('description').value.trim(),
      amount: parseFloat($('amount').value) || 0,
      date: $('date').value,
      category: $('category').value
    };
  }

  function fillForm(exp){
    $('expense-id').value = exp.id || '';
    $('description').value = exp.description || '';
    $('amount').value = exp.amount || '';
    $('date').value = exp.date || '';
    $('category').value = exp.category || 'Other';
    $('save-btn').textContent = exp.id ? 'Update Expense' : 'Add Expense';
  }

  function resetForm(){
    $('expense-id').value='';
    $('expense-form').reset();
    $('save-btn').textContent = 'Add Expense';
  }

  function applyFilters(list){
    const cat = $('filter-category').value;
    const from = $('filter-from').value;
    const to = $('filter-to').value;
    return list.filter(e=>{
      if(cat && cat!=='All' && e.category !== cat) return false;
      if(from && e.date < from) return false;
      if(to && e.date > to) return false;
      return true;
    });
  }

  function bindEvents(){
    document.addEventListener('click', (ev)=>{
      const btn = ev.target.closest('button');
      if(!btn) return;
      // edit
      if(btn.matches('.btn-icon') || btn.matches('.edit')){
        const id = btn.dataset.id;
        const list = StorageAPI.getExpenses();
        const exp = list.find(x=>x.id===id);
        if(exp) fillForm(exp);
        return;
      }
      // delete with modal confirmation
      if(btn.matches('.btn-delete') || btn.matches('.delete')){
        const id = btn.dataset.id;
        showModal('Delete this expense? This action cannot be undone.', ()=>{
          StorageAPI.deleteExpense(id);
          refresh();
          showToast('Expense deleted','warn');
        });
        return;
      }
    });

    $('expense-form').addEventListener('submit', (e)=>{
      e.preventDefault();
      const data = readForm();
      if(!data.description || !data.date) return alert('Please provide description and date');
      if(data.id){
        StorageAPI.updateExpense(data.id, data);
      }else{
        StorageAPI.addExpense(data);
      }
      resetForm();
      refresh();
    });

  $('reset-btn').addEventListener('click', ()=>{ resetForm(); showToast('Form reset','warn'); });
  $('apply-filters').addEventListener('click', ()=>{ currentPage = 1; refresh(); });
  $('clear-filters').addEventListener('click', ()=>{ $('filter-category').value='All'; $('filter-from').value=''; $('filter-to').value=''; currentPage = 1; refresh(); });
    // export / import
    $('export-filtered').addEventListener('click', ()=>{ downloadCSV(applyFilters(StorageAPI.getExpenses())); });
    $('export-all').addEventListener('click', ()=>{ downloadCSV(StorageAPI.getExpenses()); });
    $('import-csv').addEventListener('click', ()=>{ $('import-file').click(); });
    $('import-file').addEventListener('change', handleFileImport);
    // clear all
    $('clear-all').addEventListener('click', ()=>{
      showModal('Delete ALL expenses? This cannot be undone.', ()=>{
        StorageAPI.saveExpenses([]);
        refresh();
        showToast('All expenses deleted','warn');
      });
    });
    // search
  $('search').addEventListener('input', ()=>{ currentPage = 1; refresh(); });
    // theme toggle
    const themeBtn = $('theme-toggle');
    if(themeBtn) themeBtn.addEventListener('click', ()=>{ toggleTheme(); });
    // quick-add buttons
    document.querySelectorAll('.quick-add .qa').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const desc = btn.dataset.desc || '';
        const amount = btn.dataset.amount || '';
        const category = btn.dataset.category || 'Other';
        fillForm({id:'', description:desc, amount:amount, date: new Date().toISOString().slice(0,10), category});
        validateForm();
      });
    });
    // sort
    $('sort-date').addEventListener('click', ()=>{currentSort = 'date'; refresh();});
    $('sort-amount').addEventListener('click', ()=>{currentSort = 'amount'; refresh();});
    // pagination
    const prev = $('page-prev'); const next = $('page-next');
    if(prev) prev.addEventListener('click', ()=>{ if(currentPage>1){ currentPage--; refresh(); } });
    if(next) next.addEventListener('click', ()=>{ currentPage++; refresh(); });
    // keyboard shortcuts: '/' to focus search, 'n' to focus new description
    document.addEventListener('keydown', (e)=>{
      if(e.key === '/' && document.activeElement !== $('search')){ e.preventDefault(); const s=$('search'); if(s) s.focus(); }
      if((e.key === 'n' || e.key === 'N') && document.activeElement.tagName.toLowerCase() !== 'input'){ const d=$('description'); if(d) d.focus(); }
    });
  }

  function refresh(){
    const list = StorageAPI.getExpenses();
    const filtered = applyFilters(list);
    const sorted = applySort(filtered);
    renderExpenses(sorted);
    renderSummary(sorted);
    renderChart(sorted);
  }

  // sorting state
  let currentSort = 'date';
  function applySort(list){
    const copy = list.slice();
    if(currentSort === 'date') return copy.sort((a,b)=> new Date(b.date) - new Date(a.date));
    if(currentSort === 'amount') return copy.sort((a,b)=> Number(b.amount) - Number(a.amount));
    return copy;
  }

  // CSV helpers
  function toCSV(rows){
    const header = ['id','date','description','category','amount'];
    const esc = v=> '"' + String(v||'').replace(/"/g,'""') + '"';
    const lines = [header.join(',')];
    rows.forEach(r=>{
      lines.push([r.id, r.date, r.description, r.category, r.amount].map(esc).join(','));
    });
    return lines.join('\n');
  }

  function downloadCSV(rows){
    const csv = toCSV(rows);
    const blob = new Blob([csv], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'expenses.csv';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  function handleFileImport(ev){
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if(!f) return;
    const reader = new FileReader();
    reader.onload = function(){
      try{
        const parsed = parseCSV(reader.result);
        // merge: existing + imported (import wins by id)
        const existing = StorageAPI.getExpenses();
        const map = {};
        existing.concat(parsed).forEach(e=>{ map[e.id] = e; });
        const merged = Object.values(map);
        StorageAPI.saveExpenses(merged);
        refresh();
        showToast('Import successful: ' + parsed.length + ' records','success');
      }catch(err){
          showToast('Failed to import CSV: ' + err.message,'error');
      }
    };
    reader.readAsText(f);
  }

  function parseCSV(text){
    const lines = text.split(/\r?\n/).filter(Boolean);
    if(!lines.length) return [];
    const headers = lines[0].split(',').map(h=>h.replace(/(^"|"$)/g,'').trim());
    const res = [];
    for(let i=1;i<lines.length;i++){
      const cols = splitCSVLine(lines[i]);
      const obj = {};
      headers.forEach((h,idx)=>{ obj[h]=cols[idx] || ''; });
      // normalize
      res.push({
        id: obj.id || ('imp_' + Date.now() + '_' + i),
        date: obj.date || new Date().toISOString().slice(0,10),
        description: obj.description || '',
        category: obj.category || 'Other',
        amount: Number(obj.amount) || 0
      });
    }
    return res;
  }

  // simple CSV splitter that handles quoted values
  function splitCSVLine(line){
    const out = [];
    let cur = '';
    let inQuote = false;
    for(let i=0;i<line.length;i++){
      const ch = line[i];
      if(ch === '"'){
        if(inQuote && line[i+1] === '"'){ cur += '"'; i++; continue; }
        inQuote = !inQuote; continue;
      }
      if(ch === ',' && !inQuote){ out.push(cur); cur=''; continue; }
      cur += ch;
    }
    out.push(cur);
    return out.map(s=>s.replace(/^\s+|\s+$/g,''));
  }

  // chart
  let chartInstance = null;
  function renderChart(list){
    try{
      if(typeof Chart === 'undefined') return;
      const sums = {};
      list.forEach(it=>{ sums[it.category] = (sums[it.category]||0) + Number(it.amount || 0); });
      const labels = Object.keys(sums);
      const data = labels.map(l=>sums[l]);
      const ctx = document.getElementById('category-chart');
      if(!ctx) return;
      if(chartInstance) { chartInstance.data.labels = labels; chartInstance.data.datasets[0].data = data; chartInstance.update(); return; }
      chartInstance = new Chart(ctx, {
        type: 'pie',
        data: { labels, datasets:[{data,backgroundColor: labels.map(l=>getColorForCategory(l))}] },
        options: { responsive:true, maintainAspectRatio:false }
      });
    }catch(e){ console.warn('Chart render failed', e); }
  }

  // modal helpers
  function showModal(text, onConfirm){
    const modal = $('modal');
    const previousActive = document.activeElement;
    $('modal-text').textContent = text;
    modal.setAttribute('aria-hidden','false');
    const cancel = $('modal-cancel');
    const confirm = $('modal-confirm');
    // focus trap
    const focusable = Array.from(modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(el=>!el.disabled);
    let fi = 0;
    function onKey(e){
      if(e.key === 'Escape') { clean(); }
      if(e.key === 'Tab'){
        e.preventDefault();
        fi = (fi + (e.shiftKey ? -1 : 1) + focusable.length) % focusable.length;
        focusable[fi].focus();
      }
    }
    function clean(){
      modal.setAttribute('aria-hidden','true');
      cancel.removeEventListener('click', onCancel);
      confirm.removeEventListener('click', onOk);
      document.removeEventListener('keydown', onKey);
      if(previousActive && previousActive.focus) previousActive.focus();
    }
    function onCancel(){ clean(); }
    function onOk(){ clean(); if(typeof onConfirm === 'function') onConfirm(); }
    cancel.addEventListener('click', onCancel);
    confirm.addEventListener('click', onOk);
    document.addEventListener('keydown', onKey);
    // set initial focus
    setTimeout(()=>{ confirm.focus(); }, 10);
  }

  // toast notifications
  function showToast(message, kind){
    const container = $('toasts');
    if(!container) return;
    const t = document.createElement('div');
    t.className = 'toast ' + (kind||'');
    t.textContent = message;
    container.appendChild(t);
    // remove after a short delay with fade
    setTimeout(()=>{ t.style.opacity='0'; t.style.transform='translateY(6px)'; setTimeout(()=>t.remove(),420); }, 3500);
  }

  // pagination helpers
  function updatePagination(current, totalPages){
    const container = $('pagination');
    if(!container) return;
    const info = $('page-info');
    const prev = $('page-prev');
    const next = $('page-next');
    if(totalPages <= 1){ container.setAttribute('aria-hidden','true'); } else { container.setAttribute('aria-hidden','false'); }
    info.textContent = totalPages ? ('Page ' + current + ' / ' + totalPages) : 'Page 1';
    prev.disabled = current <= 1;
    next.disabled = current >= totalPages;
  }

  // validation
  function validateForm(){
    const desc = $('description').value.trim();
    const date = $('date').value;
    const amount = $('amount').value;
    let ok = true;
    $('err-description').textContent = '';
    $('err-date').textContent = '';
    $('err-amount').textContent = '';
    if(!desc){ $('err-description').textContent = 'Description required'; ok = false; }
    if(!date){ $('err-date').textContent = 'Date required'; ok = false; }
    if(amount === '' || isNaN(Number(amount)) || Number(amount) < 0){ $('err-amount').textContent = 'Enter a valid amount'; ok = false; }
    $('save-btn').disabled = !ok;
    return ok;
  }

  // wire up simple form validation live
  (function attachValidation(){
    ['description','date','amount'].forEach(id=>{
      const el = document.getElementById(id);
      if(!el) return;
      el.addEventListener('input', validateForm);
    });
  })();

  // theme handling
  function applySavedTheme(){
    const t = localStorage.getItem('et_theme') || 'light';
    document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    const btn = $('theme-toggle'); if(btn) btn.textContent = t === 'dark' ? '☀️' : '🌙';
    if(btn) btn.setAttribute('aria-pressed', String(t==='dark'));
  }
  function toggleTheme(){
    const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('et_theme', next);
    applySavedTheme();
    showToast('Theme switched to ' + next,'success');
  }

  function init(){ applySavedTheme(); validateForm(); }

  global.UI = {bindEvents, refresh, fillForm, init};
})(window);