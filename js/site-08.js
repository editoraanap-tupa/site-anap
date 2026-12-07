
try{(function(){var r=document.getElementById("hs-row");if(!r||typeof LIVROS==="undefined")return;
if (r) r.innerHTML =LIVROS.map(function(l){return '<a class="hs-book" href="'+l.link+'" target="_blank" rel="noopener" title="'+l.titulo.replace(/"/g,"&quot;")+'"><img src="'+l.capa+'" alt="Capa: '+l.titulo.replace(/"/g,"&quot;")+'" loading="lazy"><span>'+l.titulo.split(":")[0]+'</span>'+(l.ano?'<small>'+l.ano+'</small>':'')+'</a>';}).join("");})();
}catch(_e){console.warn("ANAP:",_e&&_e.message)}
