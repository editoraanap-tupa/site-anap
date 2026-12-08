/* Download robusto para os Atlas: baixa o arquivo e, por garantia, mostra um aviso
   com link "Salvar o arquivo" (caso o navegador, um visualizador embutido ou um
   bloqueador impeça o download automático). Instituto ANAP. */
(function(){
  var box, tmr;
  function aviso(url, nome, kb){
    if(!box){
      box=document.createElement('div');
      box.setAttribute('role','status');
      box.style.cssText='position:fixed;right:18px;bottom:18px;z-index:99999;max-width:360px;background:#0d2b3e;color:#fff;'+
        'font:14px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:14px 40px 14px 16px;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.3)';
      document.body.appendChild(box);
    }
    box.innerHTML='';
    var t=document.createElement('div'); t.textContent='Arquivo pronto: '+nome+(kb?' ('+kb+')':''); box.appendChild(t);
    var s=document.createElement('div'); s.style.cssText='margin-top:6px;font-size:12.5px;opacity:.85';
    s.textContent='Se o download não começou, use o botão abaixo.'; box.appendChild(s);
    var a=document.createElement('a'); a.href=url; a.download=nome; a.target='_blank'; a.rel='noopener';
    a.textContent='Salvar o arquivo'; a.style.cssText='display:inline-block;margin-top:10px;background:#f5b521;color:#0d2b3e;font-weight:700;padding:7px 14px;border-radius:6px;text-decoration:none';
    box.appendChild(a);
    var x=document.createElement('button'); x.type='button'; x.setAttribute('aria-label','Fechar'); x.textContent='×';
    x.style.cssText='position:absolute;top:6px;right:8px;background:none;border:0;color:#fff;font-size:20px;cursor:pointer';
    x.onclick=function(){ box.style.display='none'; }; box.appendChild(x);
    box.style.display='block';
    clearTimeout(tmr); tmr=setTimeout(function(){ box.style.display='none'; }, 45000);
  }
  window.baixarArquivo=function(blob, nome){
    var url=URL.createObjectURL(blob);
    try{
      var a=document.createElement('a'); a.href=url; a.download=nome; a.style.display='none';
      document.body.appendChild(a); a.click(); setTimeout(function(){ a.remove(); },1000);
    }catch(e){}
    var kb=blob.size>1048576?(blob.size/1048576).toFixed(1).replace('.',',')+' MB':Math.round(blob.size/1024)+' KB';
    aviso(url, nome, kb);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 10*60*1000);
  };
  /* aceita também uma URL (blob: ou data:) já pronta */
  window.baixarURL=function(url, nome){
    fetch(url).then(function(r){ return r.blob(); }).then(function(b){ window.baixarArquivo(b, nome); })
      .catch(function(){ var a=document.createElement('a'); a.href=url; a.download=nome; document.body.appendChild(a); a.click(); a.remove(); });
  };
})();
