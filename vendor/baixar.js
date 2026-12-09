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
/* Referência ABNT NBR 6023:2018 ("Como citar") para todos os arquivos baixados dos Atlas.
   window.ABNT.mapa({...}) / ABNT.item({...}) devolvem uma lista de trechos [{t, b}] (b = negrito);
   ABNT.texto(), ABNT.canvas() e ABNT.pdf() escrevem esses trechos em texto puro, canvas 2D ou jsPDF,
   quebrando linhas palavra a palavra e mantendo o negrito do rótulo e do título em destaque. */
(function(){
  var MES=['jan.','fev.','mar.','abr.','maio','jun.','jul.','ago.','set.','out.','nov.','dez.'];
  var AUT='BENINI, Sandra Medina; SANTOS, Ricardo Miranda dos.';
  var EDITORA='Tupã: Instituto ANAP, 2026.';
  var SITE='https://amigosdanatureza.org/';
  function acesso(d){ d=d||new Date(); return d.getDate()+' '+MES[d.getMonth()]+' '+d.getFullYear(); }
  /* fração representativa: km representados por mm impressos -> "Escala aproximada 1:3.500.000" (2 algarismos significativos) */
  function escala(km, mm){
    var n=km*1e6/mm; if(!(n>0)||!isFinite(n)) return 'Escala variável';
    var p=Math.pow(10,Math.floor(Math.log10(n))-1); n=Math.round(n/p)*p;
    return 'Escala aproximada 1:'+Math.round(n).toLocaleString('pt-BR');
  }
  function url(caminho, hash){ var h=hash==null?'':String(hash); if(h&&h.charAt(0)!=='#') h='#'+h; return SITE+String(caminho||'').replace(/^\/+/,'')+(h==='#'?'':h); }
  function fim(s){ s=String(s).trim(); return /[.!?]$/.test(s)?s:s+'.'; }
  /* o destaque (negrito) vai no título do documento no todo, que é o atlas (parte de documento: "In:") */
  function cauda(o){ return [{t:' In: '+AUT+' '},{t:o.atlas+'.',b:1},{t:' '+EDITORA+' Disponível em: '+o.url+'. Acesso em: '+acesso(o.data)+'.'}]; }
  function mapa(o){
    var tit=o.titulo+(o.lugar?': '+o.lugar:'');
    return [{t:'Como citar:',b:1},{t:' '+AUT+' '+fim(tit)+' '+EDITORA+' 1 mapa, color. '+fim(o.escala||'Escala variável')}].concat(cauda(o));
  }
  function item(o){
    var tit=o.titulo+(o.lugar?': '+o.lugar:'');
    return [{t:'Como citar:',b:1},{t:' '+AUT+' '+fim(tit)}].concat(cauda(o));
  }
  function texto(r){ return r.map(function(x){return x.t;}).join('').replace(/\s+/g,' ').trim(); }
  /* palavras com o estilo; palavras longas demais (URL) são partidas por caractere */
  function palavras(r){ var out=[]; r.forEach(function(x){ String(x.t).split(/(\s+)/).forEach(function(w){ if(w==='') return; if(/^\s+$/.test(w)) out.push({sp:1}); else out.push({t:w,b:!!x.b}); }); }); return out; }
  function quebra(ws, larg, mede){
    var linhas=[], l=[], w=0, sp=false;
    function push(){ if(l.length) linhas.push(l); l=[]; w=0; sp=false; }
    ws.forEach(function(p){
      if(p.sp){ if(l.length) sp=true; return; }
      var pw=mede(p.t,p.b), s=sp?mede(' ',false):0;
      if(l.length && w+s+pw>larg){ push(); s=0; }
      while(pw>larg && p.t.length>1){ var k=p.t.length; while(k>1 && mede(p.t.slice(0,k),p.b)>larg-w-s) k--; l.push({t:p.t.slice(0,k),b:p.b,s:s>0}); push(); p={t:p.t.slice(k),b:p.b}; pw=mede(p.t,p.b); s=0; }
      l.push({t:p.t,b:p.b,s:s>0}); w+=s+pw; sp=false;
    });
    push(); return linhas;
  }
  /* canvas 2D: px = tamanho da fonte, fam = família; devolve o y da próxima linha */
  function canvas(g, r, x, y, larg, lh, px, fam, cor, nLinhas){
    var fn=function(b){ return (b?'700 ':'500 ')+px+'px '+fam; };
    var mede=function(t,b){ g.font=fn(b); return g.measureText(t).width; };
    var ls=quebra(palavras(r), larg, mede); if(nLinhas) return ls.length;
    g.save(); g.fillStyle=cor||'#0d2b3e'; g.textAlign='left';
    ls.forEach(function(l){ var xx=x; l.forEach(function(p){ if(p.s) xx+=mede(' ',false); g.font=fn(p.b); g.fillText(p.t,xx,y); xx+=g.measureText(p.t).width; }); y+=lh; });
    g.restore(); return y;
  }
  function linhasCanvas(g, r, larg, px, fam){ return canvas(g, r, 0, 0, larg, 0, px, fam, null, true); }
  /* jsPDF (fonte helvetica, unidades do documento); tx = função que limpa caracteres fora do latin-1 */
  /* largura de texto em Helvetica: a tabela do jsPDF fica até ~1% abaixo da métrica real (AFM), o que encavalaria
     trechos de estilos diferentes; usa o maior valor entre o jsPDF e o canvas (Arial/Liberation Sans têm a métrica da Helvetica) */
  var cx2=null;
  function largPdf(d, t, b, fs){
    d.setFont('helvetica', b?'bold':'normal'); var w=d.getStringUnitWidth(t)*fs;
    try{ if(!cx2) cx2=document.createElement('canvas').getContext('2d'); cx2.font=(b?'bold ':'')+'1000px Helvetica, Arial, "Liberation Sans", sans-serif'; w=Math.max(w, cx2.measureText(t).width/1000*fs); }catch(e){}
    return w/d.internal.scaleFactor;
  }
  function pdf(d, r, x, y, larg, lh, tx){
    tx=tx||function(s){ return String(s).replace(/[−–—]/g,'-').replace(/[^\x00-\xff]/g,''); };
    var fs=d.getFontSize(), atual=d.getFont().fontStyle;
    var mede=function(t,b){ return largPdf(d, tx(t), b, fs); };
    var ls=quebra(palavras(r), larg, mede);
    /* palavras seguidas no mesmo estilo saem num só trecho (o leitor de PDF cuida dos espaços) */
    ls.forEach(function(l){ var xx=x, seg=null;
      function sai(){ if(!seg) return; d.setFont('helvetica', seg.b?'bold':'normal'); d.text(tx(seg.t), seg.x, y); xx=seg.x+mede(seg.t,seg.b); seg=null; }
      l.forEach(function(p){ if(seg && seg.b===p.b){ seg.t+=(p.s?' ':'')+p.t; return; } sai(); if(p.s) xx+=mede(' ',false); seg={t:p.t,b:p.b,x:xx}; });
      sai(); y+=lh; });
    d.setFont('helvetica', atual||'normal'); return y;
  }
  function linhasPdf(d, r, larg, tx){ tx=tx||function(s){return s;}; var fs=d.getFontSize(); var at=d.getFont().fontStyle; var n=quebra(palavras(r), larg, function(t,b){ return largPdf(d, tx(t), b, fs); }).length; d.setFont('helvetica', at||'normal'); return n; }
  window.ABNT={AUT:AUT, acesso:acesso, escala:escala, url:url, mapa:mapa, item:item, texto:texto, canvas:canvas, linhasCanvas:linhasCanvas, pdf:pdf, linhasPdf:linhasPdf,
    /* referência do atlas no todo (para a tela) */
    atlas:function(nome, caminho, d){ return [{t:AUT+' '},{t:nome+'.',b:1},{t:' '+EDITORA+' Disponível em: '+url(caminho)+'. Acesso em: '+acesso(d)+'.'}]; },
    html:function(r){ return r.map(function(x){ var s=String(x.t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); return x.b?'<b>'+s+'</b>':s; }).join(''); }};
})();
