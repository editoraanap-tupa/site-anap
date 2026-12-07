
try{{
  const list=document.getElementById("figs-list"),img=document.getElementById("figs-img"),cap=document.getElementById("figs-cap"),dlg=document.getElementById("fig-zoom");
  if(list&&img){
    list.addEventListener("click",e=>{const b=e.target.closest("button[data-src]");if(!b)return;
      list.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));
      img.src=b.dataset.src;img.alt=b.dataset.t;cap.innerHTML="";const s=document.createElement("b");s.textContent=b.dataset.t;cap.append(s," · Elaboração: EDAN/ANAP");});
    (document.getElementById("figs-open")||document.createElement("i")).addEventListener("click",()=>{const z=document.getElementById("fz-img");z.src=img.src;z.alt=img.alt;document.getElementById("fz-cap").textContent=img.alt;
      if(dlg.showModal)dlg.showModal();});
    (document.getElementById("fz-close")||document.createElement("i")).addEventListener("click",()=>dlg.close());
    dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close();});
  }
}
}catch(_e){console.warn("ANAP:",_e&&_e.message)}
