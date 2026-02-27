import { login } from './auth.js';
import { renderCartBadge } from './cart.js';

document.addEventListener('DOMContentLoaded', ()=>{
  renderCartBadge(document.querySelector('#cart-count'));
  const form=document.querySelector('#form');
  const email=document.querySelector('#email');
  const pass=document.querySelector('#pass');
  const name=document.querySelector('#name');
  const err=document.querySelector('#err');
  if(form){
    form.addEventListener('submit',e=>{
      e.preventDefault();
      err.textContent='';
      try{
        login({email:email.value,password:pass.value,name:name.value});
        const url=new URLSearchParams(location.search).get('redirect')||'./index.html';
        location.href=url;
      }catch(ex){
        err.textContent=ex.message||'Login failed';
      }
    });
  }
});
