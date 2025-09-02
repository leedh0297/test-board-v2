(function(){
  const { getCurrent, setCurrent, clearCurrent, findByCred } = window.$store;

  function rootPrefix(){
    const p = location.pathname;
    return (p.includes('/users/') || p.includes('/board/') || p.includes('/todos/') || p.includes('/auth/')) ? '../' : '';
  }
  function rootHref(rel){ return rootPrefix() + rel; }

  function login(username, password){
    const u = findByCred(username, password);
    if(!u) return null;
    if(u.approved === false){ return { pending:true }; }
    setCurrent({ id:u.id, username:u.username, role:u.role, email:u.email });
    return getCurrent();
  }
  function logout(){ clearCurrent(); }
  function current(){ return getCurrent(); }
  function isAdmin(){ return current() && current().role==='admin'; }

  function requireLogin(redirectRel){
    if(!current()){
      alert('로그인이 필요합니다.');
      location.href = rootHref(redirectRel || 'index.html');
    }
  }
  function requireAdmin(){
    if(!current()) return requireLogin('index.html');
    if(!isAdmin()){ alert('관리자만 접근 가능합니다.'); location.href = rootHref('index.html'); }
  }

  function renderTopbarUser(target){
    const el = typeof target==='string' ? document.querySelector(target) : target;
    if(!el) return;
    const u = current();
    el.innerHTML = u ? `
      <span class="badge">${u.username}</span>
      <span class="badge role-${u.role}">${u.role}</span>
      <button class="btn" id="btnLogout">로그아웃</button>` :
      `<a class="btn" href="${rootHref('index.html')}">로그인</a>
       <a class="btn primary" href="${rootHref('auth/signup.html')}">사용자 등록</a>`;
    const out = el.querySelector('#btnLogout');
    if(out){ out.addEventListener('click', ()=>{ logout(); location.href = rootHref('index.html'); }); }
  }

  window.$auth = { login, logout, current, isAdmin, requireLogin, requireAdmin, renderTopbarUser };
})();
// 자동으로 사이드바의 '사용자 등록' 링크를 현재 권한에 맞게 연결
window.addEventListener('DOMContentLoaded', ()=>{
  const u = current();
  const isAdm = isAdmin();
  document.querySelectorAll('a[data-user-create]').forEach(a=>{
    if(isAdm){
      a.textContent = '사용자 등록';
      a.setAttribute('href', rootHref('users/form.html'));
    }else{
      a.textContent = '사용자 등록';
      a.setAttribute('href', rootHref('auth/signup.html'));
    }
  });
});
