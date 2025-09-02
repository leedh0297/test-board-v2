(function(){
  function qs(sel, parent=document){ return parent.querySelector(sel); }
  function qsa(sel, parent=document){ return Array.from(parent.querySelectorAll(sel)); }
  function fmt2(n){ return String(n).padStart(2,'0'); }
  function formatDate(d){
    const dt = (d instanceof Date) ? d : new Date(d);
    return dt.getFullYear()+"-"+fmt2(dt.getMonth()+1)+"-"+fmt2(dt.getDate())+" "+fmt2(dt.getHours())+":"+fmt2(dt.getMinutes());
  }
  function getParam(key){ return new URL(location.href).searchParams.get(key); }
  function paginate(items, page=1, perPage=10){
    const total = items.length; const totalPages = Math.max(1, Math.ceil(total/perPage));
    const p = Math.min(Math.max(1, Number(page)||1), totalPages);
    const start = (p-1)*perPage; const slice = items.slice(start, start+perPage);
    return { page:p, perPage, total, totalPages, slice };
  }
  function renderPagination(container, total, page, perPage, onGo){
    const totalPages = Math.max(1, Math.ceil(total/perPage));
    container.innerHTML = '';
    const btn = (label, p, disabled=false, active=false)=>{
      const b = document.createElement('button');
      b.className = 'page-btn'+(active?' active':'');
      b.textContent = label; b.disabled = disabled; b.addEventListener('click',()=>onGo(p));
      container.appendChild(b);
    };
    btn('〈', Math.max(1, page-1), page===1);
    const windowSize = 5;
    let start = Math.max(1, page - Math.floor(windowSize/2));
    let end = Math.min(totalPages, start + windowSize - 1);
    start = Math.max(1, Math.min(start, end - windowSize + 1));
    for(let p=start; p<=end; p++) btn(String(p), p, false, p===page);
    btn('〉', Math.min(totalPages, page+1), page===totalPages);
  }
  window.$common = { qs, qsa, formatDate, getParam, paginate, renderPagination };
})();