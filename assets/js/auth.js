(function(){
  // $store가 로드되지 않았을 때를 대비한 안전한 접근
  function getStore() {
    return window.$store || {};
  }
  
  const { getCurrent, setCurrent, clearCurrent, findByCred } = getStore();

  function rootPrefix(){
    const p = location.pathname;
    return (p.includes('/users/') || p.includes('/board/') || p.includes('/todos/') || p.includes('/auth/') || p.includes('/mypage/')) ? '../' : '';
  }
  function rootHref(rel){ return rootPrefix() + rel; }

  function login(username, password){
    try {
      if(!findByCred) return null;
      const u = findByCred(username, password);
      if(!u) return null;
      if(u.approved === false){ return { pending:true }; }
      if(setCurrent) setCurrent({ id:u.id, username:u.username, role:u.role, email:u.email });
      return getCurrent ? getCurrent() : null;
    } catch(e) {
      return null;
    }
  }
  function logout(){ 
    try {
      if(clearCurrent) clearCurrent(); 
    } catch(e) {
      // 무시
    }
  }
  function current(){ 
    try {
      return getCurrent ? getCurrent() : null;
    } catch(e) {
      return null;
    }
  }
  function isAdmin(){ 
    const user = current();
    return user && user.role==='admin'; 
  }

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
      <a class="btn" href="${rootHref('mypage/index.html')}">마이페이지</a>
      <button class="btn" id="btnLogout">로그아웃</button>` :
      `<a class="btn" href="${rootHref('index.html')}">로그인</a>
       <a class="btn primary" href="${rootHref('auth/signup.html')}">사용자 등록</a>`;
    const out = el.querySelector('#btnLogout');
    if(out){ out.addEventListener('click', ()=>{ logout(); location.href = rootHref('index.html'); }); }
  }

  function renderSidebar(target){
    const el = typeof target==='string' ? document.querySelector(target) : target;
    if(!el) return;
    const u = current();
    const isAdminUser = isAdmin();
    
    // $store가 로드되지 않았을 때를 대비한 기본 카테고리
    let categories = [];
    try {
      const store = getStore();
      categories = store.allBoardCategories ? store.allBoardCategories() : [];
    } catch(e) {
      // $store가 아직 로드되지 않은 경우 기본 카테고리 사용
      categories = [
        {id: 1, name: '전체 게시판', slug: 'all', order: 1},
        {id: 2, name: '공지사항', slug: 'notice', order: 2},
        {id: 3, name: '자유게시판', slug: 'free', order: 3}
      ];
    }
    
    el.innerHTML = `
      <div class="brand">게시판</div>
      <ul>
        <li><a href="${rootHref('index.html')}">🏠 <span>메인</span></a></li>
        ${u ? `<li><a href="${rootHref('mypage/index.html')}">👤 <span>마이페이지</span></a></li>` : ''}
        ${isAdminUser ? `
        <li class="group">사용자관리</li>
        <li><a href="${rootHref('users/list.html')}">👥 <span>사용자 목록</span></a></li>
        <li><a href="${rootHref('users/form.html')}">➕ <span>사용자 등록</span></a></li>
        ` : ''}
        <li class="group">게시판</li>
        ${categories.map(cat => 
          `<li><a href="${rootHref('board/list.html')}?category=${cat.slug}">📋 <span>${cat.name}</span></a></li>`
        ).join('')}
        <li><a href="${rootHref('board/form.html')}">✏️ <span>게시글 등록</span></a></li>
        ${isAdminUser ? `<li><a href="${rootHref('board/categories.html')}">⚙️ <span>게시판 관리</span></a></li>` : ''}
        <li class="group">Todo</li>
        <li><a href="${rootHref('todos/list.html')}">✅ <span>투두</span></a></li>
      </ul>
    `;
  }

  window.$auth = { login, logout, current, isAdmin, requireLogin, requireAdmin, renderTopbarUser, renderSidebar };
})();
// 자동으로 사이드바의 '사용자 등록' 링크를 현재 권한에 맞게 연결
window.addEventListener('DOMContentLoaded', ()=>{
  // $store가 로드된 후 사이드바 다시 렌더링
  setTimeout(() => {
    const sidebar = document.getElementById('sidebar');
    if(sidebar) {
      renderSidebar(sidebar);
    }
  }, 100);
  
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
