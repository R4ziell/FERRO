'use strict'
// Lightweight shared interactions for the PWA and bundled native clients.
const FerroFX=(()=>{
 let previous=null,dialogTitle='',logoShown=false
 const timers=new WeakMap()
 function enabled(){
  return !db?.iron?.still&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 }
 function pulse(node,cls,ms=360){
  if(!node?.classList||!enabled())return
  const old=timers.get(node)
  if(old){clearTimeout(old.timer);node.classList.remove(old.cls)}
  node.classList.remove(cls)
  // Restart only this element. Timers and animation do not gate user actions.
  void node.offsetWidth
  node.classList.add(cls)
  timers.set(node,{cls,timer:setTimeout(()=>{node.classList.remove(cls);timers.delete(node)},ms)})
 }
 function pageChanged(name){
  if(name===previous)return
  previous=name
  pulse(document.querySelector('main'),'fx-page',390)
  pulse(document.querySelector('nav'),'fx-navigation',310)
  if(!logoShown){logoShown=true;pulse(document.querySelector('.logo img'),'fx-brand',650)}
 }
 function dialog(title,wasOpen){
  if(!wasOpen||title!==dialogTitle)pulse(document.querySelector('#modal .inside'),'fx-sheet',330)
  dialogTitle=title
 }
 function series(row,done,all){
  if(!done)return
  pulse(row,all?'fx-series-final':'fx-series',480)
  pulse(row.querySelector?.('.mark'),'fx-mark',400)
  pulse(document.querySelector('.counter'),'fx-counter',270)
 }
 function toast(node){pulse(node,'fx-toast',300)}
 function complete(){pulse(document.querySelector('#modal .feFinish'),'fx-finish',600)}
 return {enabled,pageChanged,dialog,series,toast,complete}
})()
