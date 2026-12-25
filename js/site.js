(()=>{
const $=s=>document.querySelector(s);
const defaults={
 company:{name:'Babisco World',tagline:'Moments made magnificent',phone:'+2348052148575',email:'',address:'No. 122 Liberty Stadium Road, Ibadan, Oyo State, Nigeria',instagram:'https://www.instagram.com/babiscoworld/',facebook:'https://www.facebook.com/Babiscoworld',whatsapp:'+2348052148575'},
 team:[{name:'DJ SAB',role:'DJ & Entertainment',image:'images/SAB.jpg'},{name:'DJ WEZEE',role:'DJ & Entertainment',image:'images/WEZEE.jpg'},{name:'ADEOLA',role:'Director, Babisco Catering',image:'images/cathering.jpg'},{name:'Babisco World',role:'Our creative team',image:'images/logo.jpg'}]
};
window.babiscoSupabase=window.supabase?.createClient?.('https://usclpivydhozqonwykpi.supabase.co','sb_publishable_dKlGm8UZ57dPXKorLFqiKw_AIE7Y9zV');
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
function renderProjects(projects){
 const grid=$('.preview-grid');
 if(!grid||!Array.isArray(projects))return;if(!projects.length){grid.innerHTML='<div class=\"loading-card\">New celebrations coming soon.</div>';return;}
 grid.innerHTML=projects.slice(0,3).map((item,i)=>{
  const src=esc(item.src||'images/logo.jpg'),title=esc(item.title||'Babisco celebration');
  const media=item.type==='video'
   ? '<video muted autoplay loop playsinline preload="metadata" src="'+src+'"></video>'
   : '<img loading="lazy" src="'+src+'" alt="'+title+'">';
  return '<a href="catalog.html" class="preview-tile '+(i===0?'preview-tall':'')+'">'+media+'<span>'+title+'</span></a>';
 }).join('');
}
function renderContent(data){
 const c={...defaults.company,...(data.company||{})};
 document.title=(c.name||defaults.company.name)+' — '+(c.tagline||defaults.company.tagline);
 const phone=$('#contact-phone');
 if(phone){phone.textContent=c.phone||defaults.company.phone;phone.href='tel:'+String(c.phone||defaults.company.phone).replace(/[^+\d]/g,'');}
 const address=$('#contact-address');if(address)address.textContent=c.address||defaults.company.address;
 const instagram=$('#instagram-link');if(instagram)instagram.href=c.instagram||defaults.company.instagram;
 const facebook=$('#facebook-link');if(facebook)facebook.href=c.facebook||defaults.company.facebook;
 document.querySelectorAll('.brand-name').forEach(el=>{const parts=String(c.name||defaults.company.name).trim().split(/\s+/);const last=parts.length>1?parts.pop():'WORLD';el.innerHTML=esc(parts.join(' ')||c.name)+' <small>'+esc(last)+'</small>';});
 const footerLine=$('.site-footer>p');if(footerLine)footerLine.textContent=c.tagline||\"Making life's celebrations magnificent.\";
 const grid=$('#team-grid');
 if(grid){const team=Array.isArray(data.team)&&data.team.length?data.team:defaults.team;grid.innerHTML=team.map(person=>'<article class="team-card"><img loading="lazy" src="'+esc(person.image||'images/logo.jpg')+'" alt="'+esc(person.name)+'"><h3>'+esc(person.name)+'</h3><p>'+esc(person.role||'Babisco World')+'</p></article>').join('');}
 renderProjects(data.projects);
}
let siteData={company:defaults.company,team:defaults.team,projects:null};
fetch('https://raw.githubusercontent.com/babisco-world/babisco/main/content/site.json?v='+Date.now(),{cache:'no-store'})
 .then(r=>{if(!r.ok)throw new Error('Content unavailable');return r.json();})
 .then(data=>{siteData={...siteData,...data};renderContent(siteData);})
 .catch(()=>renderContent(siteData));
$('#enquiry-form')?.addEventListener('submit',async e=>{
 e.preventDefault();
 const formEl=e.currentTarget,form=Object.fromEntries(new FormData(formEl).entries());
 const note=$('#form-note'),button=formEl.querySelector('button[type="submit"]');
 if(form.website)return;
 if(button){button.disabled=true;button.textContent='Sending enquiry…';}
 if(note)note.textContent='Sending your enquiry securely…';
 try{
  const {error}=await window.babiscoSupabase.from('enquiries').insert([{name:String(form.name||'').trim(),email:String(form.email||'').trim(),event:String(form.event||'').trim(),message:String(form.message||'').trim()}]);
  if(error)throw error;
  const c=siteData.company||defaults.company,raw=String(c.whatsapp||c.phone||defaults.company.phone).trim();
  const waUrl=/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(raw)?raw:'https://wa.me/'+raw.replace(/[^\d]/g,'');
  const success=$('#form-success'),link=$('#success-whatsapp');
  if(link)link.href=waUrl;
  formEl.classList.add('hidden');if(success)success.classList.remove('hidden');
 }catch(error){
  if(note)note.textContent='We could not send your enquiry just now. Please try again or contact us on WhatsApp.';
  if(button){button.disabled=false;button.textContent='Send your enquiry ↗';}
  console.error('Enquiry submission failed:',error);
 }
});
})();