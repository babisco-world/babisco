(()=>{
const $=s=>document.querySelector(s);
const defaults={
 company:{name:'Babisco World',tagline:'Moments made magnificent',phone:'+2348052148575',email:'',address:'No. 122 Liberty Stadium Road, Ibadan, Oyo State, Nigeria',instagram:'https://www.instagram.com/babiscoworld/',facebook:'https://www.facebook.com/Babiscoworld',whatsapp:'+2348052148575',heroImage:'hpicture.jpg'},
 team:[{name:'DJ SAB',role:'DJ & Entertainment',image:'images/SAB.jpg'},{name:'DJ WEZEE',role:'DJ & Entertainment',image:'images/WEZEE.jpg'},{name:'ADEOLA',role:'Director, Babisco Catering',image:'images/cathering.jpg'},{name:'Babisco World',role:'Our creative team',image:'images/logo.jpg'}]
};
const year=$('#year');if(year)year.textContent=new Date().getFullYear();
const toggle=$('.menu-toggle'),nav=$('.main-nav');
toggle?.addEventListener('click',()=>{
 const open=nav.classList.toggle('open');
 toggle.setAttribute('aria-expanded',String(open));
 toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
 nav.classList.remove('open');
 toggle?.setAttribute('aria-expanded','false');
 toggle?.setAttribute('aria-label','Open navigation');
}));
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let mediaRevision=0;
function mediaUrl(value,version=mediaRevision){
 const raw=String(value||'').trim();
 if(!raw)return '';
 if(/^(data:|blob:)/i.test(raw))return raw;
 let resolved;
 if(/^https?:/i.test(raw))resolved=new URL(raw);
 else{let clean=raw.split('\\').join('/');while(clean.startsWith('./'))clean=clean.slice(2);while(clean.startsWith('/'))clean=clean.slice(1);if(clean.toLowerCase().startsWith('babisco/'))clean=clean.slice(8);resolved=new URL(clean,document.baseURI);}
 if(version)resolved.searchParams.set('v',String(version));
 return resolved.href;
}
function renderProjects(projects){
 const grid=$('.preview-grid');
 if(!grid||!Array.isArray(projects))return;if(!projects.length){grid.innerHTML='<div class=\"loading-card\">New celebrations coming soon.</div>';return;}
 grid.innerHTML=projects.slice(0,3).map((item,i)=>{
  const src=esc(mediaUrl(item.src||'images/logo.jpg',mediaRevision)),title=esc(item.title||'Babisco celebration');
  const media=item.type==='video'
   ? '<video muted autoplay loop playsinline preload="metadata" src="'+src+'"></video>'
   : '<img loading="lazy" src="'+src+'" alt="'+title+'">';
  return '<a href="catalog.html" class="preview-tile '+(i===0?'preview-tall':'')+'">'+media+'<span>'+title+'</span></a>';
 }).join('');
}
function renderContent(data){
 const c={...defaults.company,...(data.company||{})};
 updateWhatsApp(c.whatsapp||c.phone);
 document.title=(c.name||defaults.company.name)+' — '+(c.tagline||defaults.company.tagline);
 const phone=$('#contact-phone');
 if(phone){phone.textContent=c.phone||defaults.company.phone;phone.href='tel:'+String(c.phone||defaults.company.phone).replace(/[^+\d]/g,'');}
 const email=$('#contact-email');if(email){email.textContent=c.email||'Email Babisco World';email.href=c.email?'mailto:'+c.email:'#';email.hidden=!c.email;}
 const address=$('#contact-address');if(address)address.textContent=c.address||defaults.company.address;
 const heroImage=$('#hero-image');if(heroImage){const nextHero=mediaUrl(c.heroImage||defaults.company.heroImage,mediaRevision);heroImage.alt='Guests celebrating at a Babisco World event';if(nextHero&&heroImage.dataset.loadedSrc!==nextHero){if(heroImage.currentSrc===nextHero||heroImage.src===nextHero){heroImage.dataset.loadedSrc=nextHero;}else{const preload=new Image();preload.onload=()=>{heroImage.src=nextHero;heroImage.dataset.loadedSrc=nextHero;};preload.onerror=()=>{console.warn('The new hero image could not be loaded; keeping the current image.');};preload.src=nextHero;}}}
 const instagram=$('#instagram-link');if(instagram){instagram.href=c.instagram||defaults.company.instagram;instagram.hidden=!c.instagram;}
 const facebook=$('#facebook-link');if(facebook){facebook.href=c.facebook||defaults.company.facebook;facebook.hidden=!c.facebook;}
 document.querySelectorAll('.brand-name').forEach(el=>{const parts=String(c.name||defaults.company.name).trim().split(/\s+/);const last=parts.length>1?parts.pop():'WORLD';el.innerHTML=esc(parts.join(' ')||c.name)+' <small>'+esc(last)+'</small>';});
 const footerLine=$('#footer-tagline');if(footerLine)footerLine.textContent=c.tagline||"Making life's celebrations magnificent.";
 const grid=$('#team-grid');
 if(grid){const team=Array.isArray(data.team)&&data.team.length?data.team:defaults.team;grid.innerHTML=team.map(person=>'<article class="team-card"><img loading="lazy" src="'+esc(mediaUrl(person.image||'images/logo.jpg',mediaRevision))+'" alt="'+esc(person.name)+'"><h3>'+esc(person.name)+'</h3><p>'+esc(person.role||'Babisco World')+'</p></article>').join('');}
 renderProjects(data.projects);
 window.dispatchEvent(new CustomEvent('babisco:content',{detail:{...data,revision:mediaRevision}}));
}
let siteData={company:defaults.company,team:defaults.team,projects:null};
let lastContent='',lastRevision=0,refreshInFlight=false;
async function refreshPublishedContent(){
 if(refreshInFlight)return;
 refreshInFlight=true;
 try{
  const response=await fetch('https://usclpivydhozqonwykpi.supabase.co/rest/v1/site_content?select=content,revision,updated_at&id=eq.main',{headers:{apikey:'sb_publishable_dKlGm8UZ57dPXKorLFqiKw_AIE7Y9zV'},cache:'no-store'});
  if(!response.ok)throw new Error('Live content unavailable');
  const rows=await response.json();if(!Array.isArray(rows)||!rows.length)throw new Error('Live content not initialized');
  const row=rows[0],revision=Number(row.revision)||0;
  if(revision<lastRevision)return;
  const data=row.content,fingerprint=String(revision)+'|'+JSON.stringify(data);
  if(fingerprint!==lastContent){
   lastRevision=revision;mediaRevision=revision||Date.parse(row.updated_at)||Date.now();lastContent=fingerprint;
   siteData={...siteData,...data};
   renderContent(siteData);
  }
 }catch(error){if(!lastContent)renderContent(siteData);}
 finally{refreshInFlight=false;}
}
const initialHero=$('#hero-image');if(initialHero?.complete&&initialHero.naturalWidth>0)initialHero.dataset.loadedSrc=initialHero.src;
refreshPublishedContent();
let liveClient=null;
try{if(window.supabase?.createClient){liveClient=window.supabase.createClient('https://usclpivydhozqonwykpi.supabase.co','sb_publishable_dKlGm8UZ57dPXKorLFqiKw_AIE7Y9zV');liveClient.channel('babisco-live-site').on('postgres_changes',{event:'*',schema:'public',table:'site_content',filter:'id=eq.main'},payload=>{const next=payload.new?.content,revision=Number(payload.new?.revision)||0;if(next&&revision>=lastRevision){const fingerprint=String(revision)+'|'+JSON.stringify(next);if(fingerprint!==lastContent){lastRevision=revision;mediaRevision=revision||Date.parse(payload.new?.updated_at)||Date.now();lastContent=fingerprint;siteData={...siteData,...next};renderContent(siteData);}}}).subscribe();}}catch(error){console.warn('Live updates unavailable; polling remains active.',error);}
window.addEventListener('pageshow',refreshPublishedContent);
window.addEventListener('focus',refreshPublishedContent);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPublishedContent();});
window.setInterval(()=>{if(!document.hidden)refreshPublishedContent();},5000);
function whatsappHref(value){
 const raw=String(value||defaults.company.whatsapp).trim();
 if(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(raw))return raw;
 return 'https://wa.me/'+raw.replace(/[^\d]/g,'');
}
function updateWhatsApp(value){
 const href=whatsappHref(value);
 ['whatsapp-float','nav-whatsapp','hero-whatsapp','work-whatsapp'].forEach(id=>{const link=document.getElementById(id);if(link)link.href=href;});
 document.querySelectorAll('.whatsapp-cta').forEach(link=>{link.href=href;});
}
updateWhatsApp(defaults.company.whatsapp);
})();
