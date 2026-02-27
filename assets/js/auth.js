const AUTH_KEY='auth.v1';
function read(){try{const raw=localStorage.getItem(AUTH_KEY);return raw?JSON.parse(raw):null}catch(_){return null}}
function write(user){if(user)localStorage.setItem(AUTH_KEY,JSON.stringify(user));else localStorage.removeItem(AUTH_KEY)}
export function getUser(){return read()}
export function isLoggedIn(){return !!read()}
export function login({email,password,name}){const trimmed=(email||'').trim();if(!trimmed||!(password||'').trim())throw new Error('Missing credentials');const n=name&&name.trim()?name.trim():trimmed.split('@')[0]||'User';const user={email:trimmed,name:n,ts:Date.now()};write(user);return user}
export function logout(){write(null)}
export function mountAuth(){const user=read();const loginLink=document.querySelector('#login-link');const userBox=document.querySelector('#user-box');const userName=document.querySelector('#user-name');const logoutBtn=document.querySelector('#logout-link');if(user){if(loginLink)loginLink.style.display='none';if(userBox)userBox.style.display='flex';if(userName)userName.textContent='Hi, '+user.name;if(logoutBtn){logoutBtn.onclick=()=>{logout();location.reload()}}}else{if(loginLink)loginLink.style.display='inline-flex';if(userBox)userBox.style.display='none'}}
