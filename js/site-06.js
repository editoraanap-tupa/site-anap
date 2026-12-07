
try{{
  const d=document.getElementById("ph-zoom"),im=document.getElementById("phz-img"),cp=document.getElementById("phz-cap");
  document.addEventListener("click",e=>{const b=e.target.closest("button[data-zoom]");if(!b)return;const i=b.querySelector("img");im.src=b.dataset.zoom;var dl=document.getElementById("phz-dl");if(dl)dl.href=b.dataset.zoom;im.alt=i?i.alt:"";cp.textContent=im.alt;if(d.showModal)d.showModal();});
  (document.getElementById("phz-close")||document.createElement("i")).addEventListener("click",()=>d.close());
  d.addEventListener("click",e=>{if(e.target===d)d.close();});
}
}catch(_e){console.warn("ANAP:",_e&&_e.message)}
