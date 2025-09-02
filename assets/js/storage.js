(function(){
  const K = { users:'app_users', posts:'app_posts', todos:'app_todos', current:'app_current_user' };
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
        {id:1, title:'환영합니다', content:'블루 테마 게시판 데모입니다.', author:'admin', authorId:1, createdAt:now-86400000},
        {id:2, title:'첫 글', content:'로그인하면 글을 쓸 수 있어요.', author:'user1', authorId:2, createdAt:now-3600000}
      ]);
    }
    if(!localStorage.getItem(K.todos)){
      const now = Date.now();
      write(K.todos,[
        {id:1, userId:2, text:'샘플 투두 1 (user1)', done:false, createdAt:now-200000},
        {id:2, userId:2, text:'샘플 투두 2 (user1)', done:true, createdAt:now-100000}
      ]);
    }
  }

  function nextId(arr){ return (arr.reduce((m,o)=>Math.max(m,o.id||0),0))+1; }

  // Users
  function allUsers(){ return read(K.users).map(u=> (u && typeof u.approved==='boolean')? u : ({...u, approved:true})); }
  function saveUsers(list){ write(K.users, list); }
  function upsertUser(u){
    const list = allUsers();
    if(u.id){ const i = list.findIndex(x=>x.id===u.id); if(i>-1) list[i] = u; else list.push(u); }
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
    if(t.id){ const i=list.findIndex(x=>x.id===t.id); if(i>-1) list[i]=t; else list.push(t); }
    else { t.id = nextId(list); t.createdAt = Date.now(); list.push(t); }
    saveTodos(list); return t;
  }
  function delTodo(id){ const list = allTodos().filter(t=>t.id!==Number(id)); saveTodos(list); }

  // Current user
  function setCurrent(u){ write(K.current, u); }
  function getCurrent(){ return read(K.current, null); }
  function clearCurrent(){ localStorage.removeItem(K.current); }

  seed();
  window.$store = { K, allUsers, saveUsers, upsertUser, getUser, delUser, findByCred,
                    allPosts, savePosts, upsertPost, getPost, delPost,
                    allTodos, saveTodos, upsertTodo, delTodo,
                    setCurrent, getCurrent, clearCurrent };
})();