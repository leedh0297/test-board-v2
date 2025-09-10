(function(){
  const K = { users:'app_users', posts:'app_posts', todos:'app_todos', current:'app_current_user', boardCategories:'app_board_categories' };
  const read = (k, def=[])=>{ try{ return JSON.parse(localStorage.getItem(k)) ?? def; }catch{ return def; } };
  const write = (k, v)=> localStorage.setItem(k, JSON.stringify(v));

  function seed(){
    if(!localStorage.getItem(K.users)){
      const now = Date.now();
      write(K.users,[
        {id:1, username:'admin', email:'admin@example.com', password:'admin123', role:'admin', approved:true, createdAt:now},
        {id:2, username:'user1', email:'user1@example.com', password:'user123', role:'user', approved:true, createdAt:now}
      ]);
    }
    if(!localStorage.getItem(K.posts)){
      const now = Date.now();
      write(K.posts,[
        {id:1, title:'환영합니다', content:'블루 테마 게시판 데모입니다.', author:'admin', authorId:1, categoryId:2, createdAt:now-86400000},
        {id:2, title:'첫 글', content:'로그인하면 글을 쓸 수 있어요.', author:'user1', authorId:2, categoryId:3, createdAt:now-3600000}
      ]);
    }
    if(!localStorage.getItem(K.todos)){
      const now = Date.now();
      write(K.todos,[
        {id:1, userId:2, title:'샘플 투두 1', content:'샘플 투두 내용입니다.', text:'샘플 투두 1 (user1)', done:false, priority:'medium', startDate:now-200000, endDate:now+86400000, createdAt:now-200000},
        {id:2, userId:2, title:'샘플 투두 2', content:'샘플 투두 내용입니다.', text:'샘플 투두 2 (user1)', done:true, priority:'high', startDate:now-100000, endDate:now+172800000, createdAt:now-100000}
      ]);
    }
    if(!localStorage.getItem(K.boardCategories)){
      const now = Date.now();
      write(K.boardCategories,[
        {id:1, name:'전체 게시판', slug:'all', order:1, isDefault:true, isSystem:true, createdAt:now},
        {id:2, name:'공지사항', slug:'notice', order:2, isDefault:false, isSystem:true, createdAt:now},
        {id:3, name:'자유게시판', slug:'free', order:3, isDefault:false, isSystem:false, createdAt:now}
      ]);
    }
  }

  function nextId(arr){ return (arr.reduce((m,o)=>Math.max(m,o.id||0),0))+1; }

  // Users
  function allUsers(){ return read(K.users).map(u=> (u && typeof u.approved==='boolean')? u : ({...u, approved:true})); }
  function saveUsers(list){ write(K.users, list); }
  function upsertUser(u){
    const list = allUsers();
    if(u.id){ 
      const i = list.findIndex(x=>x.id===u.id); 
      if(i>-1) {
        // 기존 사용자 수정 시 createdAt 보존
        const existingUser = list[i];
        list[i] = { ...u, createdAt: existingUser.createdAt };
      } else {
        list.push(u);
      }
    }
    else { u.id = nextId(list); u.createdAt = Date.now(); list.push(u); }
    saveUsers(list); return u;
  }
  function getUser(id){ return allUsers().find(u=>u.id===Number(id)); }
  function delUser(id){ const list = allUsers().filter(u=>u.id!==Number(id)); saveUsers(list); }
  function findByCred(username, password){ return allUsers().find(u=>u.username===username && u.password===password); }

  // Posts
  function allPosts(){ return read(K.posts); }
  function savePosts(list){ write(K.posts, list); }
  function upsertPost(p){
    const list = allPosts();
    if(p.id){ const i = list.findIndex(x=>x.id===p.id); if(i>-1) list[i]=p; else list.push(p); }
    else { p.id = nextId(list); p.createdAt = Date.now(); list.push(p); }
    savePosts(list); return p;
  }
  function getPost(id){ return allPosts().find(p=>p.id===Number(id)); }
  function delPost(id){ const list = allPosts().filter(p=>p.id!==Number(id)); savePosts(list); }

  // Todos
  function allTodos(){ return read(K.todos); }
  function saveTodos(list){ write(K.todos, list); }
  function upsertTodo(t){
    const list = allTodos();
    if(t.id){ 
      const i=list.findIndex(x=>x.id===t.id); 
      if(i>-1) {
        // 기존 투두 수정 시 createdAt 보존
        const existing = list[i];
        list[i] = { ...t, createdAt: existing.createdAt };
      } else {
        list.push(t);
      }
    }
    else { 
      t.id = nextId(list); 
      t.createdAt = Date.now(); 
      // 기존 text 필드와 호환성을 위해 유지
      if(!t.text) t.text = t.title || '제목 없음';
      list.push(t); 
    }
    saveTodos(list); return t;
  }
  function delTodo(id){ const list = allTodos().filter(t=>t.id!==Number(id)); saveTodos(list); }

  // Board Categories
  function allBoardCategories(){ return read(K.boardCategories).sort((a,b)=>a.order-b.order); }
  function saveBoardCategories(list){ write(K.boardCategories, list); }
  function upsertBoardCategory(cat){
    const list = allBoardCategories();
    if(cat.id){ 
      const i = list.findIndex(x=>x.id===cat.id); 
      if(i>-1) {
        // 기존 카테고리 수정 시 createdAt 보존
        const existing = list[i];
        list[i] = { ...cat, createdAt: existing.createdAt };
      } else {
        list.push(cat);
      }
    } else { 
      cat.id = nextId(list); 
      cat.createdAt = Date.now(); 
      list.push(cat); 
    }
    saveBoardCategories(list); 
    return cat;
  }
  function getBoardCategory(id){ return allBoardCategories().find(c=>c.id===Number(id)); }
  function delBoardCategory(id){ 
    const list = allBoardCategories().filter(c=>c.id!==Number(id) && !c.isSystem); 
    saveBoardCategories(list); 
  }

  // Current user
  function setCurrent(u){ write(K.current, u); }
  function getCurrent(){ return read(K.current, null); }
  function clearCurrent(){ localStorage.removeItem(K.current); }

  seed();
  window.$store = { K, allUsers, saveUsers, upsertUser, getUser, delUser, findByCred,
                    allPosts, savePosts, upsertPost, getPost, delPost,
                    allTodos, saveTodos, upsertTodo, delTodo,
                    allBoardCategories, saveBoardCategories, upsertBoardCategory, getBoardCategory, delBoardCategory,
                    setCurrent, getCurrent, clearCurrent };
})();