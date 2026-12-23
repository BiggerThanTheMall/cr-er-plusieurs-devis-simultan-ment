// ==UserScript==
// @name         Modulr - Création de Devis en Masse
// @namespace    http://tampermonkey.net/
// @version      2.0.4
// @description  Création de devis en masse par Fetch dans la session Modulr de chaque utilisateur
// @author       LTOA Assurances
// @match        https://courtage.modulr.fr/fr/scripts/clients/clients_card.php*
// @grant        none
// @downloadURL  https://raw.githubusercontent.com/BiggerThanTheMall/cr-er-plusieurs-devis-simultan-ment/main/modulr-creation-devis-en-masse-iframes.user.js
// @updateURL    https://raw.githubusercontent.com/BiggerThanTheMall/cr-er-plusieurs-devis-simultan-ment/main/modulr-creation-devis-en-masse-iframes.user.js
// ==/UserScript==
(() => {
  'use strict';
  const TYPES = [["2 roues",20],["Animaux",58],["Assurance scolaire",49],["Assurance Vie",53],["Assurance voyage",8],["Audit Assurance Global",40],["Automobile",2],["Dommage ouvrage",10],["Emprunteur",26],["Epargne Salariale",60],["Extension santé - Renfort ou Ayant Droit",52],["Flotte auto",6],["Flotte immeubles",7],["Habitation principale",1],["Habitation secondaire",11],["Marchandises transportées",13],["MRC",30],["MRH",3],["MRI",29],["MRP",41],["Perte d'exploitation",14],["PJ",15],["PNO",23],["Prévoyance collective C",28],["Prévoyance collective EP",48],["Prévoyance collective NC",47],["Prévoyance Décès",38],["Prévoyance Frais Généraux Permanents (FGP)",35],["Prévoyance Garantie Accident de la Vie",32],["Prévoyance Homme Clé",36],["Prévoyance Indemnité Journalière Hospitalisation (IJH)",34],["Prévoyance Individuelle TNS",27],["Prévoyance Mandataire Sociale",37],["Prévoyance Obsèques",33],["Rapatriement (GRC)",44],["RC Batiment",55],["RC constructeur",16],["RC décennale",17],["RC des dirigeants",18],["RC Marchandise",42],["RC PRO",25],["RC Terrain",62],["RC Vie privée",24],["RCMS",61],["Retraite",50],["Santé collective C",45],["Santé collective EP",46],["Santé collective NC",19],["Santé Individuelle Particulier",5],["Santé Individuelle TNS",39],["Surcomplémentaire Santé",43],["Surcomplémentaire Santé Non Résponsable",56],["TRC - Tous risques chantier",51],["Vie",9],["ZZZ_Biennale",57],["ZZZ_Libre2",21],["ZZZ_Libre3",54],["ZZZ_Libre4",4],["ZZZ_Libre5",12],["ZZZ_Libre6",22]];
  const BINOMES = [['', 'Aucun'], ['138','Eddy'],['144','Ghais'],['141','Jake'],['217','Louli'],['139','Nadia'],['163','Youness'],['140','ZZZ_Faicel'],['142','ZZZ_Inssaf'],['143','ZZZ_Wesley']];
  const REFERENTS = [['','Aucun'],['33','Doryan KALAH'],['23','Eddy KALAH'],['24','Ghais Kalah'],['28','Jake CASIMIR'],['36','Louli VULLIOD-PIN'],['22','Nadia KALAH'],['2','Sheana KRIEF'],['29','Wesley DAUX'],['39','Youness OUACHBAB']];
  const COMPANIES = [["67","+SIMPLE"],["41","2MA"],["80","ACPS"],["43","ACS AMI"],["35","ADD VALUE"],["37","AFI ESCA"],["50","AGIS"],["2","ALLIANZ"],["48","ALPTIS"],["90","AMY UNDERWRITING"],["49","APICIL"],["59","APIVIA"],["3","APRIL"],["51","AS SOLUTION"],["62","ASAF AFPS"],["54","ASSURMAX"],["38","AVANTAGE"],["5","AXA"],["83","AXA Juridica"],["104","AXECE"],["105","AXECE"],["31","Ami 3F"],["76","BROKOLI"],["100","CAMACTE"],["53","CARMINE"],["75","CBA"],["91","CEGEMA"],["45","CFDP"],["65","CIEL ASSURANCES"],["101","CO-COURTAGE ALDEA"],["97","Colonna Partners"],["34","Coverity"],["82","DAMAN Assurances"],["103","DIF ASSURANCE"],["44","DIGITAL INSURE"],["86","EDIFICA"],["56","ENTORIA"],["89","Eres Group"],["33","FMA"],["92","Fil Assistance"],["4","GENERALI"],["94","GENERALI - CO-COURTAGE YACINE ACHAHDI"],["78","HELVETIA"],["63","HENNER"],["85","Help Courtage"],["39","Heomi"],["40","IASSURE"],["88","ILONA"],["81","KASE"],["47","KOLBAT (ex RCDPRO)"],["36","LABALETTE"],["102","MATRISK"],["46","MAXANCE"],["52","METLIFE"],["84","MFA"],["95","MILA"],["72","MONDIAL CARE"],["70","MUTUELLE MIEUX ETRE"],["71","Malakoff"],["55","NEOLIANE"],["32","NOVELIA"],["29","Netvox"],["74","ODDO"],["93","ORUS"],["68","REGIS CO-COURTIER - ALLIANZ"],["61","REPAM"],["30","SANTIANE neoliane"],["64","SOLLY AZAR"],["99","SPRING"],["57","SPVIE"],["9","SWISS LIFE"],["107","Santé Vet'"],["98","Stoïk"],["66","TETRIS"],["79","UNICED"],["42","UNIM"],["73","VIE PLUS"],["69","YSA SOLUTIONS"],["77","ZENIOO"],["58","ZEPHIR"]];
  const STATUTS = [['current','En cours'],['pricing','En tarification'],['delivered','Remis'],['canceled','Sans suite'],['refused','Refus'],['pending_approval','En attente de validation'],['pending_parts','En attente de pièce']];
  const $ = (sel, parent=document) => parent.querySelector(sel);
  const escapeHTML = v => String(v).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const clientId = new URL(location.href).searchParams.get('id');
  if (!clientId || !/^\d+$/.test(clientId)) return;
  let busy = false, stop = false, rows = [], companyCache = new Map();
  const today = () => { const d = new Date(); return [String(d.getDate()).padStart(2,'0'),String(d.getMonth()+1).padStart(2,'0'),d.getFullYear()].join('/'); };
  const options = (list, v='') => list.map(([id,label]) => '<option value="'+escapeHTML(id)+'"'+(String(id)===String(v)?' selected':'')+'>'+escapeHTML(label)+'</option>').join('');
  const style=document.createElement('style');
  style.textContent=`
#devis-fetch-overlay{font-family:inherit!important}
#devis-fetch-overlay>section{max-width:96vw;max-height:94vh;background:var(--mdr-color-surface,#fff)!important;color:var(--mdr-color-text,#131f2e)!important;border-radius:var(--mdr-radius-lg,12px)!important}
#devis-fetch-overlay :is(button,input:not([type=checkbox]),select){font-family:inherit;font-size:13px;min-height:var(--button-height,33px);border-radius:var(--mdr-radius-sm,6px)!important;padding:5px 10px!important}
#devis-fetch-overlay #df-run:not(:disabled){background:var(--mdr-color-primary,#688396);border-color:var(--mdr-color-primary,#688396);color:var(--mdr-color-on-primary,#fff)}
#devis-fetch-overlay>section{box-sizing:border-box;display:flex;flex-direction:column;gap:12px!important;width:min(1250px,96vw)!important;height:min(90vh,950px)!important;padding:24px!important;border-radius:14px!important;box-shadow:0 22px 70px #0004;overflow:hidden!important}
#devis-fetch-overlay h2{margin:0 0 5px;font-size:22px;font-weight:650;color:#173b55}
#devis-fetch-overlay p{margin:0;color:#64748b}
#devis-fetch-overlay input:not([type=checkbox]),#devis-fetch-overlay select{box-sizing:border-box;border:1px solid #d6dee7;background:#fff;border-radius:7px;padding:9px 11px;color:#26394b;min-width:0}
#devis-fetch-overlay button{border:1px solid #c8d4df;border-radius:7px;background:#f7f9fc;color:#294b63;padding:9px 13px;font-weight:600;cursor:pointer}
#devis-fetch-overlay button:hover{background:#eaf2f7}
#devis-fetch-overlay #df-run{background:#216389;color:white;border-color:#216389}
#devis-fetch-overlay #df-types{border:1px solid #e0e7ef;border-radius:10px;min-height:110px;max-height:175px!important;padding:12px;align-content:start;gap:9px!important;overscroll-behavior:contain}
#devis-fetch-overlay #df-types label{display:flex;gap:8px;align-items:center;padding:7px 9px;background:#f6f9fc;border-radius:6px;font-size:12px!important;min-height:18px;cursor:pointer}
#devis-fetch-overlay #df-types label:hover{background:#e9f2f8}
#devis-fetch-overlay .df-table-wrap{min-height:130px;flex:1;overflow:auto;overscroll-behavior:contain;border:1px solid #dce5ee;border-radius:10px}
#devis-fetch-overlay table{min-width:860px;border-collapse:separate!important;border-spacing:0}
#devis-fetch-overlay th{position:sticky;top:0;z-index:1;text-align:left;background:#eaf1f6;padding:12px;color:#37516a;font-size:12px}
#devis-fetch-overlay td{padding:10px 7px;border-top:1px solid #e9eef3;vertical-align:middle;font-size:12px}
#devis-fetch-overlay td select{width:100%;max-width:100%}
#devis-fetch-overlay tr:nth-child(even) td{background:#f9fbfc}
#devis-fetch-overlay #df-log{flex:0 0 auto;max-height:105px!important;min-height:35px;overflow:auto;border-radius:8px;margin:0!important}
#devis-fetch-overlay .df-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
#devis-fetch-overlay .df-confirm{padding:6px 0}
#devis-fetch-overlay .df-progress{border:1px solid #dce7f0;border-radius:10px;padding:12px;background:#f8fbfd}
#devis-fetch-overlay .df-progress-track{height:9px;border-radius:99px;background:#dfe9f1;overflow:hidden;margin:8px 0}
#devis-fetch-overlay #df-progress-fill{height:100%;width:0%;background:#2784b6;transition:width .35s ease;border-radius:99px}
#devis-fetch-overlay .df-progress-title{display:flex;justify-content:space-between;align-items:center;font-weight:600;color:#2b526b}
#devis-fetch-overlay .df-global-label{display:flex;align-items:center;gap:5px;white-space:nowrap}
#devis-fetch-overlay .df-global-label select:disabled{opacity:.45;background:#eef1f4}
#devis-fetch-overlay .df-actions select{max-width:185px}
#devis-fetch-overlay>section{overflow-y:auto!important;height:min(94vh,1050px)!important;gap:9px!important;position:relative;padding:20px 24px!important}
#devis-fetch-overlay #df-types{flex:0 0 165px;min-height:120px;max-height:165px!important;overflow-y:auto!important;scrollbar-gutter:stable;overscroll-behavior:contain}
#devis-fetch-overlay .df-table-wrap{min-height:230px;flex:1 1 320px;overflow:auto!important;scrollbar-gutter:stable;overscroll-behavior:contain}
#devis-fetch-overlay .df-table-wrap table{min-width:950px}
#devis-fetch-overlay .df-global-settings{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px!important;align-items:end}
#devis-fetch-overlay .df-global-settings>strong{grid-column:1/-1}
#devis-fetch-overlay .df-global-label{min-width:0;display:grid;grid-template-columns:18px 1fr;grid-template-rows:auto auto;gap:5px 6px;align-items:center}
#devis-fetch-overlay .df-global-label label{grid-column:1/-1;display:flex;gap:7px;align-items:center;cursor:pointer;font-weight:500} 
#devis-fetch-overlay .df-global-label{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:7px!important;min-width:0}
#devis-fetch-overlay .df-global-label label{display:flex!important;align-items:center;gap:7px;min-height:22px}
#devis-fetch-overlay .df-global-label select{display:block!important;position:relative!important;grid-column:auto!important;flex:0 0 auto!important;width:100%!important;max-width:100%!important;min-width:0!important;min-height:38px!important;height:38px!important;padding:7px 10px!important;font-size:13px!important;opacity:1!important;pointer-events:auto!important;cursor:pointer!important;appearance:auto!important;-webkit-appearance:menulist!important}
#devis-fetch-overlay .df-table-wrap select{min-height:36px!important;height:36px!important;appearance:auto!important;-webkit-appearance:menulist!important;pointer-events:auto!important}
#devis-fetch-overlay .df-header{display:flex;align-items:center;justify-content:space-between;gap:12px}
#devis-fetch-overlay #df-close{border:0;background:transparent;font-size:26px;line-height:1;padding:4px 9px;color:#597083}
#devis-fetch-overlay #df-close:hover{background:#edf3f7}
#devis-fetch-overlay .df-actions{flex-shrink:0}
#devis-fetch-overlay .df-progress{flex-shrink:0}
#devis-fetch-overlay .df-global-label select.has_ms:has(+.ms-parent),
#devis-fetch-overlay .df-table-wrap select.has_ms:has(+.ms-parent){display:none!important}
#devis-fetch-overlay .df-global-label .ms-parent{width:100%!important;max-width:100%}
#devis-fetch-overlay label[for="df-grc-contact"][hidden],#devis-fetch-overlay #df-log:empty{display:none!important}
#devis-fetch-overlay label[for="df-grc-contact"]:not([hidden]){display:flex!important;gap:12px;align-items:center;flex-wrap:wrap}
#devis-fetch-overlay input#df-grc-contact{max-width:200px;min-width:145px}
#devis-fetch-overlay #df-run{margin-inline-start:auto}
#devis-fetch-overlay .df-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
#devis-fetch-overlay .df-footer .df-actions{margin:0!important}
#devis-fetch-overlay #df-run:disabled{opacity:.6;cursor:default}
#devis-fetch-overlay #df-types label{min-height:26px;box-sizing:border-box;padding:4px 8px}
@media(max-width:850px){#devis-fetch-overlay .df-global-settings{grid-template-columns:repeat(2,minmax(0,1fr))}#devis-fetch-overlay>section{padding:14px!important}}


@media(max-width:850px){#devis-fetch-overlay #df-types{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
`;
  document.head.appendChild(style);
  const picked=new Set();
  const setOptions = (sel,list,val) => { sel.innerHTML=options(list,val); };
  const modal = document.createElement('div');
  modal.id = 'devis-fetch-overlay';
  modal.style.cssText = 'display:none;position:fixed;inset:0;background:#0008;z-index:2147483000;align-items:center;justify-content:center;font-family:Arial,sans-serif';
  modal.innerHTML = '<section style="background:white;width:min(1250px,96vw);height:min(90vh,950px);overflow:auto;padding:18px;border-radius:8px;color:#243745"><h2>Creation de devis en masse - Fetch (beta)</h2><p>Chaque devis est cree dans votre session Modulr. Ne pas lancer simultanement deux creations pour le meme client.</p><input id="df-search" placeholder="Rechercher un produit" style="padding:8px;width:95%"><div id="df-types" style="max-height:145px;overflow:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:12px 0"></div><div style="overflow:auto"><table style="width:100%;border-collapse:collapse" id="df-table"></table></div><p><button id="df-add" type="button">Ajouter les produits coches</button> <button id="df-all" type="button">Tout cocher (filtre)</button></p><div style="margin:12px 0"><label><input type="checkbox" id="df-confirm"> Je confirme la creation reelle des devis selectionnes</label></div><button id="df-run" type="button">Creer les devis</button> <button id="df-stop" type="button">Interrompre apres le devis en cours</button> <button id="df-close" type="button">Fermer</button><pre id="df-log" style="white-space:pre-wrap;max-height:180px;overflow:auto;background:#f3f5f7;padding:10px"></pre></section>';
  document.body.appendChild(modal);
  const section=modal.firstElementChild;
  const heading=section.querySelector('h2'); heading.textContent='Création de devis en masse';
  const header=document.createElement('div');header.className='df-header';heading.before(header);header.append(heading);
  section.querySelector('p').textContent='Sélectionnez vos produits, puis définissez le référent, le binôme et la compagnie pour chaque devis.';
  const table=$('#df-table',modal), tableWrap=table.parentElement; tableWrap.classList.add('df-table-wrap');
  const add=$('#df-add',modal), all=$('#df-all',modal);
  const addBar=document.createElement('div');addBar.className='df-actions';add.parentElement.replaceWith(addBar);addBar.append(all);
  all.textContent='Tout sélectionner (filtre)';
  const clear=document.createElement('button');clear.type='button';clear.textContent='Tout désélectionner';addBar.append(clear);
  const global=document.createElement('div');global.className='df-actions';global.style.cssText='padding:10px 12px;background:#f2f7fa;border:1px solid #dae6ef;border-radius:8px';
  global.innerHTML='<strong style="margin-right:9px">Appliquer à tous</strong> <div class="df-global-label"><label for="df-same-status"><input type="checkbox" id="df-same-status"> Même état</label><select id="df-global-status"></select></div> <div class="df-global-label"><label for="df-same-referent"><input type="checkbox" id="df-same-referent"> Même référent</label><select id="df-global-referent"></select></div> <div class="df-global-label"><label for="df-same-binome"><input type="checkbox" id="df-same-binome"> Même binôme</label><select id="df-global-binome"></select></div> <div class="df-global-label"><label for="df-same-company"><input type="checkbox" id="df-same-company"> Même compagnie</label><select id="df-global-company"></select></div>';
  global.classList.add('df-global-settings');
  tableWrap.before(global);
  // ModulR injecte la date requise et le binôme après le choix du produit GRC.
  const grcDateLabel=document.createElement('label');
  grcDateLabel.style.cssText='font-size:13px;font-weight:500;line-height:1.6';
  grcDateLabel.textContent='Rapatriement (GRC) · Dernière relance ou envoi du devis ';
  const grcDate=document.createElement('input');
  grcDate.type='date';grcDate.id='df-grc-contact';grcDateLabel.htmlFor=grcDate.id;
  grcDateLabel.append(grcDate);
  grcDateLabel.hidden=true;
  tableWrap.before(grcDateLabel);
  setOptions($('#df-global-status',modal),[['','Sans changement'],...STATUTS],'');
  setOptions($('#df-global-referent',modal),REFERENTS,'');
  setOptions($('#df-global-binome',modal),BINOMES,'');
  setOptions($('#df-global-company',modal),[['','Sans changement'],...COMPANIES],'');
  const globalSettings=[['status','df-global-status','df-same-status'],['referent','df-global-referent','df-same-referent'],['binome','df-global-binome','df-same-binome'],['company','df-global-company','df-same-company']];
  function applyGlobals() {
    for(const [key,id,check] of globalSettings) {
      if($('#'+check,modal).checked) rows.forEach(row=>{row[key]=$('#'+id,modal).value;});
    }
    renderRows();
  }
  for(const [key,id,check] of globalSettings) {
    const select=$('#'+id,modal),checkbox=$('#'+check,modal);
    checkbox.onchange=()=>{if(checkbox.checked)applyGlobals();else renderRows();};
    select.onchange=()=>{checkbox.checked=true;applyGlobals();};
  }
  clear.onclick=()=>{rows=[];picked.clear();renderTypes();renderRows();};
  all.onclick=()=>{$('#df-types',modal).querySelectorAll('.df-type').forEach(el=>{picked.add(el.value);el.checked=true;});syncRows();};
  
  $('#df-confirm',modal).closest('div').remove();
  const run=$('#df-run',modal), halt=$('#df-stop',modal), close=$('#df-close',modal);
  const actions=document.createElement('div');actions.className='df-actions';run.before(actions);actions.append(run);
  const footer=document.createElement('div');footer.className='df-footer';
  actions.before(footer);footer.append(addBar,actions);
  const titleOfRun=()=>{run.textContent=rows.length===1?'Créer le devis':rows.length?'Créer les '+rows.length+' devis':'Créer les devis';};
  titleOfRun();run.disabled=true;
  halt.remove();header.append(close);close.textContent='×';close.title='Fermer';close.setAttribute('aria-label','Fermer la fenêtre');
  const progress=document.createElement('div');progress.className='df-progress';progress.style.display='none';
  progress.innerHTML='<div class="df-progress-title"><span id="df-progress-state">Préparation...</span><span id="df-progress-count">0/0</span></div><div class="df-progress-track"><div id="df-progress-fill"></div></div><div id="df-progress-detail" style="font-size:12px;color:#64748b">Initialisation</div>';
  footer.after(progress);
  function updateProgress(done,total,message,detail) {
    progress.style.display='block';
    $('#df-progress-count',modal).textContent=done+'/'+total;
    $('#df-progress-fill',modal).style.width=(total?Math.round(100*done/total):0)+'%';
    $('#df-progress-state',modal).textContent=message;
    $('#df-progress-detail',modal).textContent=detail||'';
  }
  const search=$('#df-search',modal);search.placeholder='Rechercher un type de devis...';search.style.width='100%';
  const log = s => { $('#df-log',modal).textContent += s+'\n'; };
  function renderTypes() {
    const search = $('#df-search',modal).value.toLowerCase();
    $('#df-types',modal).innerHTML = TYPES.filter(x=>x[0].toLowerCase().includes(search)).map(([label,id])=>'<label style="font-size:12px"><input type="checkbox" class="df-type" value="'+id+'" '+(picked.has(String(id))?'checked':'')+'> '+escapeHTML(label)+'</label>').join('');
    $('#df-types',modal).querySelectorAll('.df-type').forEach(el=>el.onchange=()=>{
      if(el.checked)picked.add(el.value);else picked.delete(el.value);
      syncRows();
    });
  }
  function syncRows(){
    rows=rows.filter(r=>picked.has(r.id));
    TYPES.forEach(([label,id])=>{if(picked.has(String(id))&&!rows.some(r=>r.id===String(id)))rows.push({id:String(id),label,status:'current',referent:'',binome:'',company:''});});
    applyGlobals();
  }
  function renderRows() {
    grcDateLabel.hidden=!rows.some(row=>row.id==='44');
    grcDate.disabled=grcDateLabel.hidden;
    grcDate.required=!grcDateLabel.hidden;
    titleOfRun();
    run.disabled=busy||!rows.length||run.dataset.checkNeeded==='true';
    if(grcDateLabel.hidden)grcDate.value='';
    $('#df-table',modal).innerHTML = '<thead><tr><th>Produit</th><th>État</th><th>Référent</th><th>Binôme</th><th>Compagnie</th><th></th></tr></thead><tbody>'+rows.map((r,i)=>'<tr data-i="'+i+'"><td>'+escapeHTML(r.label)+'</td><td><select data-key="status">'+options(STATUTS,r.status)+'</select></td><td><select data-key="referent">'+options(REFERENTS,r.referent)+'</select></td><td><select data-key="binome">'+options(BINOMES,r.binome)+'</select></td><td><select data-key="company">'+options([['','Aucune compagnie'],...COMPANIES],r.company)+'</select></td><td><button data-remove="'+i+'" type="button">Retirer</button></td></tr>').join('')+'</tbody>';
    $('#df-table',modal).querySelectorAll('select[data-key]').forEach(sel=>{
      const index=Number(sel.closest('tr').dataset.i), key=sel.dataset.key;
      const setting=globalSettings.find(s=>s[0]===key);
      sel.disabled=false;
      sel.onchange=()=>{
        rows[index][key]=sel.value;
        if(setting)$('#'+setting[2],modal).checked=false;
        renderRows();
      };
    });
    $('#df-table',modal).querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const removed=rows[Number(b.dataset.remove)];picked.delete(removed.id);rows.splice(Number(b.dataset.remove),1);renderTypes();renderRows();});
    rows.forEach((r,i)=>loadCompanies(r).then(list=>{
      if(rows[i]!==r)return;
      const sel=$('#df-table tr[data-i="'+i+'"] select[data-key="company"]',modal);
      if(sel) {setOptions(sel,[['','Aucune compagnie'],...list],r.company);sel.disabled=false; sel.onchange=()=>{r.company=sel.value;$('#df-same-company',modal).checked=false;renderRows();};}
    }).catch(err=>{const sel=$('#df-table tr[data-i="'+i+'"] select[data-key="company"]',modal);if(sel){setOptions(sel,[['','Aucune compagnie'],...COMPANIES],r.company);sel.disabled=false;sel.onchange=()=>{r.company=sel.value;$('#df-same-company',modal).checked=false;renderRows();};}log('Compagnies '+r.label+' : liste de secours utilisée'); }));
  }
  async function loadCompanies(row) {
    if(companyCache.has(row.id)) return companyCache.get(row.id);
    const response=await fetch('/fr/scripts/companies_product_types/companies_product_types_get_companies.php',{
      method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','X-Requested-With':'XMLHttpRequest'},body:new URLSearchParams({product_type_id:row.id})
    });
    if(!response.ok)throw Error('Chargement compagnies HTTP '+response.status);
    const body=await response.text();
    let companies=[];
    const html=new DOMParser().parseFromString(body,'text/html');
    const inputs=Array.from(html.querySelectorAll('input[name="companies[]"]'));
    if(inputs.length) {
      companies=inputs.map(input=>{
        const label=html.querySelector('label[for="'+input.id+'"]');
        return [String(input.value), (label?.textContent||input.closest('label')?.textContent||'').trim()];
      }).filter(item=>item[0]&&item[1]);
    } else {
      try {
        let json=JSON.parse(body);
        if(typeof json==='string'){const temp=new DOMParser().parseFromString(json,'text/html');companies=Array.from(temp.querySelectorAll('input[name="companies[]"]')).map(el=>[el.value,temp.querySelector('label[for="'+el.id+'"]')?.textContent?.trim()||'']).filter(x=>x[0]&&x[1]);}
        if(typeof json==='object' && typeof json.html==='string'){const temp=new DOMParser().parseFromString(json.html,'text/html');companies=Array.from(temp.querySelectorAll('input[name="companies[]"]')).map(el=>[el.value,temp.querySelector('label[for="'+el.id+'"]')?.textContent?.trim()||'']).filter(x=>x[0]&&x[1]);}
        const source=Array.isArray(json)?json:Array.isArray(json.companies)?json.companies:Array.isArray(json.data)?json.data:null;
        if(source)companies=source.map(x=>[String(x.id??x.company_id??x.value??''),String(x.name??x.company_name??x.label??'')]).filter(x=>x[0]&&x[1]);
      } catch {}
    }
    if(!companies.length)companies=COMPANIES;
    companyCache.set(row.id,companies);
    return companies;
  }
  const created=new Set();
  async function createOne(row) {
    // Charger une vraie page de creation pour conserver les champs caches et valeurs propres a la session.
    const path='/fr/scripts/estimates/estimates_manage.php?client_id='+encodeURIComponent(clientId)+'&estimate_id=0';
    const page=await fetch(path,{credentials:'same-origin'});
    if(!page.ok)throw Error('Formulaire HTTP '+page.status);
    const doc=new DOMParser().parseFromString(await page.text(),'text/html');
    const forms=Array.from(doc.forms).filter(f=>f.querySelector('[name="estimate[product_type_id]"]'));
    const form=forms.length===1 ? forms[0] : null;
    if(!form)throw Error('Formulaire de creation introuvable (connexion expiree ?)');
    const data=new FormData(form);
    if (new URL(location.href).searchParams.get('id') !== clientId ||
        (data.get('estimate[client_id]') && data.get('estimate[client_id]') !== clientId)) throw Error('Fiche client non confirmée');
    const grc=String(row.id)==='44';
    if (!grc && row.binome && String(row.binome)!=='0' && !form.querySelector('[name="estimate[custom_12]"]'))
      throw Error('Champ binôme absent du formulaire. Vérifiez le type de devis avant de poursuivre.');
    if(grc){
      const iso=String(row.lastContact||'');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)||!Number.isFinite(Date.parse(iso))||
         new Date(iso).toISOString().slice(0,10)!==iso)throw Error('Date de dernière relance ou d’envoi à renseigner pour le devis GRC.');
      if(!BINOMES.some(([code])=>code===String(row.binome||'')))throw Error('Binôme inconnu pour le devis GRC.');
      const product=form.querySelector('select[name="estimate[product_type_id]"] option[value="44"]');
      if(!product || !/rapatriement\s*\(GRC\)/i.test(product.textContent))throw Error('Le produit GRC ne correspond plus au formulaire.');
      // Un devis ne vaut pas confirmation de réception d’une pièce d’identité.
      data.delete('estimate[custom_52]');
    }
    if(!['','0'].includes(String(data.get('estimate[estimate_id]')||'')))throw Error('Ce formulaire concerne un devis existant.');
    const set=(key,val)=>{data.set(key,String(val));};
    set('mcut',data.get('mcut')||'');
    set('action','send');set('estimate[estimate_id]','');set('estimate[client_id]',clientId);
    set('estimate[product_type_id]',row.id);set('selectItemestimate[product_type_id]',row.id);
    set('estimate[status]',row.status);set('selectItemestimate[status]',row.status);
    set('estimate[referent_user_id]',row.referent);set('selectItemestimate[referent_user_id]',row.referent);
    if(grc||data.has('estimate[custom_12]')){set('estimate[custom_12]',row.binome||'');set('selectItemestimate[custom_12]',row.binome||'');}
    set('estimate[input_date]',today());
    if(grc)set('estimate[custom_14]',row.lastContact.split('-').reverse().join('/'));
    else if(data.has('estimate[custom_14]'))set('estimate[custom_14]',today());
    data.delete('companies[]'); if(row.company)data.append('companies[]',row.company);
    // La requete observee est urlencoded ; conserver tous les noms de champs repetes.
    const params=new URLSearchParams();
    for(const [k,v] of data.entries()) {if(typeof v!=='string')throw Error('Champ fichier non gere');params.append(k,v);}
    // Le POST observe utilise client_id=0 et estimate_id=0 dans l'URL ; conserver l'action originale si presente.
    const target=new URL(form.getAttribute('action')||'/fr/scripts/estimates/estimates_manage.php?client_id=0&estimate_id=0',page.url);
    const currentPage=new URL(location.href);
    if(currentPage.pathname!=='/fr/scripts/clients/clients_card.php'||currentPage.searchParams.getAll('id').length!==1||
       currentPage.searchParams.get('id')!==clientId)throw Error('La fiche active a changé.');
    if(target.origin!==location.origin||!['/fr/scripts/estimates/estimates_manage.php','/scripts/estimates/estimates_manage.php'].includes(target.pathname)||
       target.searchParams.getAll('client_id').some(id=>!['0',clientId].includes(id))||
       target.searchParams.getAll('estimate_id').some(id=>id!=='0'))throw Error('Destination de formulaire inattendue');
    const response=await fetch(target.href,{method:'POST',credentials:'same-origin',redirect:'follow',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:params});
    if(!response.ok)throw Error('Enregistrement HTTP '+response.status);
    const resultUrl=new URL(response.url,location.href);
    const match=resultUrl.searchParams.get('open')?.match(/^element_toggle_estimate(?:data)?_([1-9]\d*)$/i);
    if(resultUrl.origin!==location.origin||resultUrl.pathname!=='/fr/scripts/clients/clients_card.php'||
       resultUrl.searchParams.getAll('open').length!==1||resultUrl.searchParams.getAll('id').length!==1)
      throw Error('Retour non reconnu. Vérifiez la fiche avant de reprendre.');
    if(!match)throw Error('Enregistrement non confirme : verifier la fiche client avant toute relance');
    const resultId=match[1];
    if(resultUrl.searchParams.get('id')!==clientId)throw Error('Retour vers mauvais client');
    if(document.querySelector('tr[data-class_name="EstimateData"][data-entity_id="'+resultId+'"]')||created.has(resultId))
      throw Error('Le devis renvoyé existe déjà. Vérifiez la fiche avant de reprendre.');
    created.add(resultId);
    return resultId;
  }
  $('#df-search',modal).oninput=renderTypes;
  $('#df-close',modal).onclick=()=>{if(!busy)modal.style.display='none';};

  $('#df-run',modal).onclick=async()=>{
    if(run.disabled)return;
    if(busy||!rows.length)return alert('Sélectionne au moins un type de devis.');
    if(!grcDateLabel.hidden&&!grcDate.reportValidity())return;
    if(!confirm('Créer '+rows.length+' devis sur la fiche n° '+clientId+' ?\n\n'+
      rows.map(row=>row.label+' · '+(REFERENTS.find(([id])=>id===row.referent)?.[1]||'Aucun référent')).join('\n')+
      '\n\nAucune tâche automatique ne sera créée avec ce lot.'))return;
    busy=true;stop=false;
    const copy=rows.map(x=>({...x,lastContact:x.id==='44'?grcDate.value:''}));
    let success=0, failed=false;
    run.disabled=true;
    updateProgress(0,copy.length,'Création en cours','Préparation du premier devis…');
    try {
      for(const row of copy){
        if(stop)break;
        updateProgress(success,copy.length,'Création en cours',row.label+'…');
        log('Création : '+row.label);
        try {
          const id=await createOne(row);
          success++;
          log('Créé : '+row.label+' — devis '+id);
          updateProgress(success,copy.length,'Création en cours',row.label+' créé — '+success+' sur '+copy.length);
        } catch(err) {
          failed=true;
          log('À vérifier : '+row.label+' — '+err.message);
          log('Arrêt de sécurité pour éviter les doublons.');
          break;
        }
      }
    } finally {
      busy=false;
      run.dataset.checkNeeded=String(failed||stop);
      run.disabled=failed||stop||!rows.length;
      const complete=!failed&&!stop&&success===copy.length;
      updateProgress(success,copy.length,complete?'Tous les devis sont créés':failed?'Vérification nécessaire':'Création interrompue',complete?'Actualisation de la fiche client…':'Vérifie les devis dans Modulr avant toute relance.');
      log('Terminé : '+success+'/'+copy.length+' devis confirmés.');
      if(complete) location.reload();
      else { log('Rechargez la fiche avant un nouveau lot et retirez les devis déjà créés.'); }
    }
  };
  renderTypes();
  function install() {
    if ($('#devis-fetch-trigger')) return;
    const button=document.createElement('button');
    button.id='devis-fetch-trigger';
    button.type='button';
    button.textContent='++';
    button.title='Créer plusieurs devis';
    button.setAttribute('aria-label','Créer plusieurs devis');
    button.className='ui_button';
    button.style.cssText='min-height:var(--button-height,33px);margin-inline-end:6px;vertical-align:middle;font-weight:600';
    button.onclick=()=>{modal.style.display='flex';};
    const findTarget=()=>{
      const block=document.querySelector('.entity_info_block_1');
      if(!block)return null;
      const addLink=Array.from(block.querySelectorAll('a[href*="estimates_manage.php"],a[href*="estimate_id=0"]'))
        .find(a=>a.querySelector('.fa-plus')||/estimate_id=0/.test(a.getAttribute('href')||''));
      return addLink||null;
    };
    const attach=()=>{
      if(button.isConnected)return true;
      const target=findTarget();
      if(!target||!target.parentElement)return false;
      target.parentElement.insertBefore(button,target);
      return true;
    };
    let refresh;
    new MutationObserver(()=>{
      if(button.isConnected || document.getElementById(button.id)) return;
      clearTimeout(refresh);
      refresh=setTimeout(()=>{if(!document.getElementById(button.id))attach();},100);
    }).observe(document.body,{childList:true,subtree:true});
    attach();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
