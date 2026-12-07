/* Painel de legenda abaixo do mapa (Atlas ANAP): legenda + histograma + camadas sobrepostas | comparativo */
(function(){
const css=`.legp{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,400px);border-top:1px solid #e2e7e3;margin-top:10px;background:#fff}
.legp>div{padding:14px 18px}.legp .lp-r{border-left:1px solid #e2e7e3;background:#fafbfa}
.legp h4{font:700 .7rem/1.2 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#4a5a52;margin:0 0 10px}
.legp .lp-top{display:grid;grid-template-columns:minmax(240px,1fr) minmax(220px,1.3fr);gap:18px;align-items:start}
.legp .lp-cl{display:flex;flex-wrap:wrap;gap:6px 18px;font:500 .84rem/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;color:#14231b}
.legp .lp-cl span{display:inline-flex;align-items:center;gap:7px}.legp .lp-cl i{width:15px;height:15px;border-radius:2px;display:inline-block;border:1px solid rgb(0 0 0/.08)}
.legp .lp-cl .sd{font-family:system-ui,sans-serif}
.legp .lp-note{color:#5d6b64;font-size:.8rem;margin:.55rem 0 0}
.legp .lp-h svg{width:100%;height:auto;display:block}
.legp .lp-ov{display:flex;flex-wrap:wrap;gap:6px 20px;font-size:.84rem;color:#14231b;margin-top:2px}
.legp .lp-ov span{display:inline-flex;align-items:center;gap:7px}.legp .lp-ov svg{width:30px;height:12px}
.legp .lp-ov b{font:italic 700 .7rem/1 Georgia,serif;color:#1d5d93;width:30px;text-align:center}
.legp .lp-sec{margin-top:18px}
.legp table{width:100%;border-collapse:collapse;font-size:.84rem}
.legp th{font-weight:600;color:#5d6b64;text-align:right;padding:5px 6px;border-bottom:1px solid #d5dcd7;font-size:.78rem}
.legp th:first-child,.legp td:first-child{text-align:left}
.legp td{padding:6px;border-bottom:1px solid #e9ecea;text-align:right;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.82rem}
.legp td:first-child{font-family:system-ui,sans-serif;font-size:.84rem}
.legp tr.rg td{font-weight:700}.legp tr.me td{background:#fff6dc;font-weight:600}
.legp tr.me td:first-child{box-shadow:inset 3px 0 #c8962a}
.legp .lp-tw{max-height:330px;overflow:auto}
.legp .lp-fn{color:#7a867f;font-size:.72rem;margin:.5rem 0 0;line-height:1.35}
@media(max-width:900px){.legp,.legp .lp-top{grid-template-columns:1fr}.legp .lp-r{border-left:0;border-top:1px solid #e2e7e3}}
@media print{.legp{break-inside:avoid}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const E=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function sym(t,c){if(t==='abc')return '<b style="color:'+c+'">Abc</b>';
 if(t==='fill')return '<svg viewBox="0 0 30 12"><rect x="2" y="1" width="26" height="10" rx="1.5" fill="'+c+'" stroke="'+c+'" stroke-opacity=".6"/></svg>';
 const w=t==='thick'?3:t==='thin'?1.2:t==='dash'?2:2,da=t==='dash'?' stroke-dasharray="4 3"':t==='dot'?' stroke-dasharray="2 2"':'';
 return '<svg viewBox="0 0 30 12"><line x1="1" y1="6" x2="29" y2="6" stroke="'+c+'" stroke-width="'+w+'"'+da+'/></svg>'}
window.LEGP=function(el,o){
 /* o: {classes:[[cor,rótulo]], note, values:[], colorOf(v), fmt(v), unit:'setores', overlays:[[tipo,cor,rótulo]], comp:{title,cols:[..],rows:[{n,v:[..],rg,me}],foot}} */
 if(!el)return;let h='<div class="lp-l"><div class="lp-top"><div><h4>Legenda</h4><div class="lp-cl">'+
  (o.classes||[]).map(c=>'<span'+(/sem dado/.test(c[1])?' class="sd"':'')+'><i style="background:'+(c[0]==='#ffffff'?'#d0d5d9':c[0])+'"></i>'+E(c[1])+'</span>').join('')+'</div>'+
  (o.note?'<p class="lp-note">'+E(o.note)+'</p>':'')+'</div><div class="lp-h">'+hist(o)+'</div></div>';
 if(o.overlays&&o.overlays.length)h+='<div class="lp-sec"><h4>Camadas sobrepostas</h4><div class="lp-ov">'+o.overlays.map(x=>'<span>'+sym(x[0],x[1])+E(x[2])+'</span>').join('')+'</div></div>';
 h+='</div>';
 const C=o.comp;
 if(C&&C.rows&&C.rows.length){h+='<div class="lp-r"><h4>'+E(C.title||'Comparativo municipal')+'</h4><div class="lp-tw"><table><thead><tr><th>'+E(C.cols[0])+'</th>'+C.cols.slice(1).map(c=>'<th>'+E(c)+'</th>').join('')+'</tr></thead><tbody>'+
  C.rows.map(r=>'<tr class="'+(r.rg?'rg':'')+(r.me?' me':'')+'"><td>'+E(r.n)+'</td>'+r.v.map(v=>'<td>'+E(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(C.foot?'<p class="lp-fn">'+E(C.foot)+'</p>':'')+'</div>'}
 el.className='legp'+(C&&C.rows&&C.rows.length?'':' lp-one');el.innerHTML=h;el.style.gridTemplateColumns=(C&&C.rows&&C.rows.length)?'':'1fr'}
function hist(o){const v=(o.values||[]).filter(x=>typeof x==='number'&&isFinite(x)).sort((a,b)=>a-b);if(v.length<3||!o.colorOf)return '';
 const lo=v[0],hi=v[v.length-1];if(!(hi>lo))return '';const NB=40,bw=(hi-lo)/NB,cnt=new Array(NB).fill(0);
 v.forEach(x=>{cnt[Math.min(NB-1,Math.floor((x-lo)/bw))]++});const mx=Math.max(...cnt),W=400,Hh=58;let s='<svg viewBox="0 0 '+W+' 86" role="img" aria-label="Distribuição dos valores">';
 cnt.forEach((c,i)=>{if(!c)return;const bh=Math.max(1.5,c/mx*Hh);const mid=lo+(i+.5)*bw;s+='<rect x="'+(i*W/NB+.5)+'" y="'+(Hh-bh+2)+'" width="'+(W/NB-1.2)+'" height="'+bh+'" fill="'+(o.colorOf(mid)||'#ccc')+'"/>'});
 s+='<line x1="0" x2="'+W+'" y1="'+(Hh+2.5)+'" y2="'+(Hh+2.5)+'" stroke="#c9d1cc"/>';
 const f=o.fmt||(x=>x.toLocaleString('pt-BR',{maximumFractionDigits:1}));
 s+='<text x="0" y="78" font-size="11.5" font-family="ui-monospace,monospace" fill="#33413a">'+E(f(lo))+'</text><text x="'+W+'" y="78" text-anchor="end" font-size="11.5" font-family="ui-monospace,monospace" fill="#33413a">'+E(f(hi))+'</text>';
 s+='<text x="'+W/2+'" y="78" text-anchor="middle" font-size="11" fill="#5d6b64">'+v.length.toLocaleString('pt-BR')+' '+E(o.unit||'setores')+' com dado</text></svg>';return s}
})();
