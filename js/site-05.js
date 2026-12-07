
try{{
  const pages=[...document.querySelectorAll('.page')],main=document.getElementById('inicio');
  const names={sobre:'Quem somos',eventos:'Eventos',publicacoes:'Publicações',educacao:'Educação',instituto:'Instituto ANAP',contato:'Contato'};
  const PX={sobre:['Quem somos','img/anap/floresta-neblina.jpg','Nossa história desde 2003'],eventos:['Eventos','img/anap/g-auditorio-cheio.jpg','Congressos, simpósios e fóruns'],publicacoes:['Publicações','img/livros/mosaico-capas.jpg','Livros, e-books e revistas'],educacao:['Educação','img/educa/ed20.jpg','EducaANAP e cursos da EDAN'],instituto:['Instituto ANAP','img/atlas/atlas-tela2.jpg','Pesquisa interdisciplinar'],contato:['Contato','img/anap/hero-araras.jpg','Fale com a ANAP']};
  const order=Object.keys(PX);
  pages.forEach(pg=>{const k=pg.dataset.page;const i=order.indexOf(k);const pick=[1,2,3].map(d=>order[((i<0?-1:i)+d+order.length)%order.length]);
    const nx=document.createElement('section');nx.className='pnx';
    nx.innerHTML='<div class="wrap"><span class="eyebrow">Continue no site</span><div class="pnx-grid">'+pick.map(n=>'<a class="pnx-card" href="#p-'+n+'"><img src="'+PX[n][1]+'" alt="" loading="lazy"><span><b>'+PX[n][0]+'</b><small>'+PX[n][2]+'</small><i aria-hidden="true">→</i></span></a>').join('')+'</div></div>';pg.append(nx);});
  const base=document.title;
  function show(){
    const h=decodeURIComponent(location.hash.slice(1));
    if(h.startsWith('/'))return;
    let el=h&&document.getElementById(h);let pg=el&&el.closest('.page');if(!pg)pg=pages[0];
    const changed=pg.hidden;
    pages.forEach(x=>x.hidden=x!==pg);
    document.querySelectorAll('nav.main a[data-pg]').forEach(a=>{const on=a.dataset.pg===pg.dataset.page;a.classList.toggle('is-on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    document.title=pg.dataset.page==='home'?base:(names[pg.dataset.page]+' · ANAP');
    requestAnimationFrame(()=>{if(!el||el===main||el===pg)window.scrollTo(0,0);else el.scrollIntoView();if(changed)window.dispatchEvent(new Event('resize'));});
    const nm=document.getElementById('nav-main');if(nm&&nm.classList.contains('open'))nm.classList.remove('open');
  }
  window.addEventListener('hashchange',show);show();
}
}catch(_e){console.warn("ANAP:",_e&&_e.message)}
