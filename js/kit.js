"use strict";
/* Theme: stored choice wins, else OS preference. */
(function initTheme(){
  var stored=null; try{stored=localStorage.getItem("ui-kit-theme")}catch(e){}
  var prefersDark=window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme=stored||(prefersDark?"dark":"light");
})();
function syncThemeButtons(){
  var dark=document.documentElement.dataset.theme==="dark";
  document.querySelectorAll("[data-theme-toggle]").forEach(function(b){
    b.setAttribute("aria-pressed",String(dark));
    b.textContent=dark?"☀ Light theme":"☾ Dark theme";
  });
}
document.addEventListener("DOMContentLoaded",function(){
  syncThemeButtons();
  document.querySelectorAll("[data-theme-toggle]").forEach(function(b){
    b.addEventListener("click",function(){
      var next=document.documentElement.dataset.theme==="dark"?"light":"dark";
      document.documentElement.dataset.theme=next;
      try{localStorage.setItem("ui-kit-theme",next)}catch(e){}
      syncThemeButtons(); toast("Theme changed to "+next+".");
    });
  });
  initModal(); initTabs(); initAccordion(); initDemoForm(); initLoadingButtons();
  document.querySelectorAll("[data-toast]").forEach(function(b){
    b.addEventListener("click",function(){toast(b.dataset.toast)});
  });
});
/* Toasts */
function toast(message){
  var region=document.querySelector(".toast-region");
  if(!region){region=document.createElement("div");region.className="toast-region";
    region.setAttribute("aria-live","polite");document.body.appendChild(region);}
  var el=document.createElement("div");el.className="toast";el.setAttribute("role","status");
  var text=document.createElement("span");text.textContent=message;
  var close=document.createElement("button");close.type="button";
  close.setAttribute("aria-label","Dismiss notification");close.textContent="×";
  close.addEventListener("click",function(){el.remove()});
  el.append(text,close);region.appendChild(el);
  setTimeout(function(){el.remove()},6000);
}
window.UiKit={toast:toast};
/* Modal with focus trap, Esc, focus restore */
function initModal(){
  var backdrop=document.getElementById("demo-modal"); if(!backdrop)return;
  var opener=null;
  function focusables(){return Array.from(backdrop.querySelectorAll(
    'button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'))
    .filter(function(el){return !el.disabled&&el.offsetParent!==null})}
  function open(btn){opener=btn;backdrop.hidden=false;
    var f=focusables(); if(f.length)f[0].focus();
    document.addEventListener("keydown",onKey);}
  function close(){backdrop.hidden=true;document.removeEventListener("keydown",onKey);
    if(opener)opener.focus();}
  function onKey(e){
    if(e.key==="Escape"){close();return}
    if(e.key!=="Tab")return;
    var f=focusables(); if(!f.length)return;
    var first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
  document.querySelectorAll("[data-open-modal]").forEach(function(b){
    b.addEventListener("click",function(){open(b)})});
  backdrop.querySelectorAll("[data-close-modal]").forEach(function(b){
    b.addEventListener("click",close)});
  backdrop.addEventListener("click",function(e){if(e.target===backdrop)close()});
}
/* Tabs: click + Arrow/Home/End, roving tabindex */
function initTabs(){
  document.querySelectorAll('[role="tablist"]').forEach(function(list){
    var tabs=Array.from(list.querySelectorAll('[role="tab"]'));
    function select(tab,focus){
      tabs.forEach(function(t){var on=t===tab;
        t.setAttribute("aria-selected",String(on));t.tabIndex=on?0:-1;
        var panel=document.getElementById(t.getAttribute("aria-controls"));
        if(panel)panel.hidden=!on;});
      if(focus)tab.focus();
    }
    tabs.forEach(function(tab,i){
      tab.addEventListener("click",function(){select(tab,false)});
      tab.addEventListener("keydown",function(e){
        var j=null;
        if(e.key==="ArrowRight")j=(i+1)%tabs.length;
        if(e.key==="ArrowLeft")j=(i-1+tabs.length)%tabs.length;
        if(e.key==="Home")j=0; if(e.key==="End")j=tabs.length-1;
        if(j!==null){e.preventDefault();select(tabs[j],true)}
      });
    });
  });
}
/* Accordion */
function initAccordion(){
  document.querySelectorAll(".accordion-btn").forEach(function(btn){
    btn.addEventListener("click",function(){
      var panel=document.getElementById(btn.getAttribute("aria-controls"));
      var open=btn.getAttribute("aria-expanded")==="true";
      btn.setAttribute("aria-expanded",String(!open));
      if(panel)panel.hidden=open;
      var icon=btn.querySelector("[aria-hidden]"); if(icon)icon.textContent=open?"+":"−";
    });
  });
}
/* Demo form validation */
function initDemoForm(){
  var form=document.getElementById("demo-form"); if(!form)return;
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var email=document.getElementById("demo-email");
    var error=document.getElementById("demo-email-error");
    var valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    email.setAttribute("aria-invalid",String(!valid));
    error.hidden=valid;
    if(!valid){email.focus();return}
    toast("Demo form is valid — nothing was sent (lab).");
  });
}
function initLoadingButtons(){
  document.querySelectorAll("[data-loading-demo]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var original=btn.innerHTML; btn.disabled=true; btn.setAttribute("aria-busy","true");
      btn.innerHTML='<span class="spinner" aria-hidden="true"></span> Saving…';
      setTimeout(function(){btn.disabled=false;btn.removeAttribute("aria-busy");
        btn.innerHTML=original;toast("Saved (demo).")},1200);
    });
  });
}
/* Sortable + paginated table helper (used by gallery and dashboard).
   rows: array of cell-text arrays; renderRow(cells) -> <tr> HTML string built
   with escaped text by the caller. */
window.UiKitTable=function(opts){
  var state={page:1,sortKey:null,dir:1,rows:opts.rows.slice()};
  var tbody=opts.tbody,pager=opts.pager,emptyEl=opts.emptyEl,pageSize=opts.pageSize||5;
  function render(){
    var totalPages=Math.max(1,Math.ceil(state.rows.length/pageSize));
    if(state.page>totalPages)state.page=totalPages;
    var start=(state.page-1)*pageSize;
    var pageRows=state.rows.slice(start,start+pageSize);
    tbody.innerHTML=pageRows.map(opts.renderRow).join("");
    if(emptyEl)emptyEl.hidden=state.rows.length!==0;
    if(pager){
      var html='<button type="button" class="page-btn" data-page="prev" '+(state.page===1?"disabled":"")+' aria-label="Previous page">‹</button>';
      for(var p=1;p<=totalPages;p++)
        html+='<button type="button" class="page-btn" data-page="'+p+'"'+(p===state.page?' aria-current="page"':"")+">"+p+"</button>";
      html+='<button type="button" class="page-btn" data-page="next" '+(state.page===totalPages?"disabled":"")+' aria-label="Next page">›</button>';
      pager.innerHTML=html;
      pager.querySelectorAll("button").forEach(function(b){
        b.addEventListener("click",function(){
          var v=b.dataset.page;
          if(v==="prev")state.page--; else if(v==="next")state.page++;
          else state.page=Number(v);
          render();
        });
      });
    }
    if(opts.onRender)opts.onRender(state.rows.length,state.page,totalPages);
  }
  function sortBy(key){
    if(state.sortKey===key)state.dir*=-1; else{state.sortKey=key;state.dir=1}
    state.rows.sort(function(a,b){
      var x=a[key],y=b[key];
      var nx=Number(x),ny=Number(y);
      var cmp=(!isNaN(nx)&&!isNaN(ny))?nx-ny:String(x).localeCompare(String(y));
      return cmp*state.dir;
    });
    state.page=1;render();
    return state.dir;
  }
  return{render:render,sortBy:sortBy,
    setRows:function(rows){state.rows=rows.slice();state.page=1;render()}};
};
window.escapeHtml=function(s){return String(s).replace(/[&<>"']/g,function(c){
  return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
