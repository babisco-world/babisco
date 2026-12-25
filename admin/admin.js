(()=>{
const $=id=>document.getElementById(id);
const on=(id,event,handler)=>{const el=$(id);if(el)el.addEventListener(event,handler);};
const REPO='babisco-world/babisco',ADMIN_ID='7bd64338-325d-47bf-bb9d-57ca02ef8f04';
const SUPABASE_URL='https://usclpivydhozqonwykpi.supabase.co';
const SUPABASE_KEY='sb_publishable_dKlGm8UZ57dPXKorLFqiKw_AIE7Y9zV';
const supabase=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
let session=null,sha='',data={company:{},team:[],projects:[]},savedSnapshot='';
const fallback={company:{name:'Babisco World',tagline:'Moments made magnificent',phone:'+2348052148575',email:'',address:'No. 122 Liberty Stadium Road, Ibadan, Oyo State, Nigeria',instagram:'https://www.instagram.com/babiscoworld/',facebook:'https://www.facebook.com/Babiscoworld',whatsapp:'+2348052148575',heroImage:'hpicture.jpg'},team:[],projects:[]};
function message(t,bad=false){$('notice').textContent=t;$('notice').style.background=bad?'#f8e6e7':'#eee8f4';$('notice').style.color=bad?'#a23b4a':'#61566e'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function loadData(){const r=await fetch('https://raw.githubusercontent.com/'+REPO+'/main/content/site.json?cache='+Date.now());if(!r.ok)throw new Error('Could not load website content.');data=await r.json();render();savedSnapshot=JSON.stringify(data);}
async function authorized(){const {data:d,error}=await supabase.auth.getSession();if(error||!d.session)return false;session=d.session;if(session.user.id!==ADMIN_ID||session.user.email!=='babiscoworld1@gmail.com'){await supabase.auth.signOut();session=null;$('login-error').textContent='This account is not authorized to administer Babisco World.';return false;}return true;}
async function connect(){const emailField=$('email'),passwordField=$('password');if(!emailField||!passwordField){const error=$('login-error');if(error)error.textContent='The sign-in form did not load correctly. Refresh the page (Ctrl+Shift+R) and try again.';return;}const email=emailField.value.trim(),password=passwordField.value;if(!email||!password){$('login-error').textContent='Enter your email and password.';return;}try{$('connect').textContent='Signing in…';$('login-error').textContent='';const {data:d,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;session=d.session;if(session.user.id!==ADMIN_ID||session.user.email!=='babiscoworld1@gmail.com'){await supabase.auth.signOut();session=null;throw new Error('This account is not authorized to administer Babisco World.');}await showApp();}catch(e){$('login-error').textContent=e.message||'Sign-in failed.';}finally{$('connect').textContent='Sign in securely ↗'}}
async function showApp(){ $('login-screen').classList.add('hidden');$('app').classList.remove('hidden');await loadData();await loadEnquiries();message('Signed in securely. Website publishing and enquiries inbox are connected.');}
on('connect','click',connect);on('password','keydown',e=>{if(e.key==='Enter')connect()});
async function callPublisher(path,content,messageText){const {data:d}=await supabase.auth.getSession();if(!d.session)throw new Error('Your session expired. Sign in again.');const r=await fetch(SUPABASE_URL+'/functions/v1/babisco-publish',{method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_KEY,'Authorization':'Bearer '+d.session.access_token},body:JSON.stringify({path,content,message:messageText})});const j=await r.json();if(!r.ok)throw new Error(j.error||'Publishing request failed.');return j;}
function adminAssetUrl(value){const raw=String(value||'').trim();if(!raw)return '';if(/^(https?:|data:|blob:)/i.test(raw))return raw;const clean=raw.replace(/\\/g,'/').replace(/^\.\//,'').replace(/^\/+/, '').replace(/^babisco\//i,'');return new URL('../'+clean,document.baseURI).href;}
function updateHeroPreview(src){const preview=$('hero-photo-preview');if(!preview)return;preview.onerror=()=>{preview.alt='Photo preview unavailable. Check the image path or upload a photo.';};preview.src=adminAssetUrl(src)||adminAssetUrl('hpicture.jpg');}
function render(){data={...fallback,...data,company:{...fallback.company,...data.company},team:data.team||[],projects:data.projects||[]};$('count-projects').textContent=data.projects.length;$('count-team').textContent=data.team.length;renderItems('projects');renderItems('team');const c=data.company;[['setting-name','name'],['setting-tagline','tagline'],['setting-phone','phone'],['setting-email','email'],['setting-address','address'],['setting-instagram','instagram'],['setting-facebook','facebook'],['setting-whatsapp','whatsapp'],['setting-hero-image','heroImage']].forEach(([id,k])=>$(id).value=c[k]||'');updateHeroPreview(c.heroImage);}
async function loadEnquiries(){
 const root=$('enquiry-list');if(!root)return;
 root.innerHTML='<div class="content-card muted">Loading enquiries…</div>';
 const {data:rows,error}=await supabase.from('enquiries').select('*').order('created_at',{ascending:false});
 if(error){root.innerHTML='<div class="content-card muted">Could not load enquiries: '+esc(error.message)+'</div>';return;}
 if(!rows.length){root.innerHTML='<div class="content-card muted">No enquiries received yet. New website submissions will appear here.</div>';return;}
 root.innerHTML=rows.map(row=>'<article class="enquiry-card"><div class="enquiry-head"><strong>'+esc(row.name)+'</strong><span class="enquiry-status '+(row.status==='new'?'is-new':'')+'">'+(row.status==='new'?'NEW':'READ')+'</span></div><div class="enquiry-meta">'+esc(row.email)+' · '+esc(row.event)+' · '+new Date(row.created_at).toLocaleString()+'</div><p>'+esc(row.message).replace(/\\n/g,'<br>')+'</p><div class="item-actions"><a href="mailto:'+encodeURIComponent(row.email)+'">Reply by email</a>'+(row.status==='new'?'<button data-read="'+row.id+'">Mark as read</button>':'')+'<button class="delete" data-remove-enquiry="'+row.id+'">Delete</button></div></article>').join('');
}
$('refresh-enquiries')?.addEventListener('click',loadEnquiries);
$('enquiry-list')?.addEventListener('click',async e=>{
 const read=e.target.closest('[data-read]'),del=e.target.closest('[data-remove-enquiry]');
 try{
  if(read){const {error}=await supabase.from('enquiries').update({status:'read'}).eq('id',read.dataset.read);if(error)throw error;await loadEnquiries();message('Enquiry marked as read.');}
  if(del&&confirm('Delete this enquiry permanently?')){const {error}=await supabase.from('enquiries').delete().eq('id',del.dataset.removeEnquiry);if(error)throw error;await loadEnquiries();message('Enquiry deleted.');}
 }catch(err){message('Inbox action failed: '+err.message,true);}
});
function renderItems(type){const arr=data[type],root=$(type==='team'?'team-list':'project-list');root.innerHTML=arr.length?arr.map((x,i)=>'<div class="item-row"><img src="'+esc(adminAssetUrl(x.image||x.src||'images/logo.jpg'))+'" onerror="this.src=\'../images/logo.jpg\'" alt=""><div class="item-info"><strong>'+esc(x.name||x.title)+'</strong><span>'+esc(x.role||x.type||x.src||'')+'</span></div><div class="item-actions"><button data-edit="'+type+'" data-index="'+i+'">Edit</button><button class="delete" data-delete="'+type+'" data-index="'+i+'">Delete</button></div></div>').join(''):'<div class="content-card muted">Nothing here yet. Use the button above to add your first '+(type==='team'?'team member':'portfolio project')+'.</div>';}
document.querySelectorAll('.side-link').forEach(b=>b.addEventListener('click',()=>go(b.dataset.tab)));document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));function go(tab){if(tab==='enquiries')loadEnquiries();document.querySelectorAll('.side-link').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id==='panel-'+tab));$('page-title').textContent=({overview:'Overview',projects:'Our work',team:'Team members',settings:'Website information',enquiries:'Enquiries inbox'})[tab];}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).classList.add('hidden')));$('add-project').addEventListener('click',()=>editProject(-1));$('add-member').addEventListener('click',()=>editMember(-1));
function editProject(i){$('project-editor').classList.remove('hidden');$('project-editor-title').textContent=i<0?'Add a project':'Edit project';$('project-index').value=i;$('project-title').value=i<0?'':data.projects[i].title;$('project-type').value=i<0?'image':data.projects[i].type;$('project-src').value=i<0?'':data.projects[i].src;$('project-file').value='';$('project-editor').scrollIntoView({behavior:'smooth',block:'center'});}
function editMember(i){$('team-editor').classList.remove('hidden');$('team-editor-title').textContent=i<0?'Add a team member':'Edit team member';$('team-index').value=i;$('member-name').value=i<0?'':data.team[i].name;$('member-role').value=i<0?'':data.team[i].role;$('member-src').value=i<0?'':data.team[i].image;$('member-file').value='';$('team-editor').scrollIntoView({behavior:'smooth',block:'center'});}
function publicMediaUrl(path){return SUPABASE_URL+'/storage/v1/object/public/babisco-media/'+path.split('/').map(encodeURIComponent).join('/');}
async function upload(file){
 if(!file)return '';
 if(file.size>50*1024*1024)throw new Error('This Supabase Free project allows files up to 50 MB each. Upgrade the Supabase plan for larger files.');
 if(!window.tus||!window.tus.Upload)throw new Error('The resumable upload library did not load. Refresh the admin page and try again.');
 const {data:d}=await supabase.auth.getSession();
 if(!d.session||d.session.user.id!==ADMIN_ID)throw new Error('Your admin session expired. Sign in again.');
 const base=file.name.toLowerCase().replace(/[^a-z0-9.-]+/g,'-');
 const path='media/'+Date.now()+'-'+base;
 message('Preparing secure upload…');
 return await new Promise((resolve,reject)=>{
  const task=new window.tus.Upload(file,{
   endpoint:'https://usclpivydhozqonwykpi.storage.supabase.co/storage/v1/upload/resumable',
   retryDelays:[0,3000,5000,10000,20000],
   headers:{authorization:'Bearer '+d.session.access_token,apikey:SUPABASE_KEY,'x-upsert':'true'},
   uploadDataDuringCreation:true,
   removeFingerprintOnSuccess:true,
   chunkSize:6*1024*1024,
   metadata:{bucketName:'babisco-media',objectName:path,contentType:file.type||'application/octet-stream',cacheControl:'3600'},
   onError:error=>reject(error),
   onProgress:(sent,total)=>message('Uploading '+base+' · '+Math.round(sent/total*100)+'%'),
   onSuccess:()=>resolve(publicMediaUrl(path))
  });
  task.findPreviousUploads().then(previous=>{if(previous.length)task.resumeFromPreviousUpload(previous[0]);task.start();}).catch(reject);
 });
}
$('project-save').addEventListener('click',async()=>{try{const i=Number($('project-index').value),title=$('project-title').value.trim(),type=$('project-type').value;if(!title)throw new Error('Add a project title.');let src=$('project-src').value.trim();const file=$('project-file').files[0];if(file){message('Uploading project media…');src=await upload(file)}if(!src)throw new Error('Choose a media file or enter an existing repository path.');const item={title,type,src};if(i<0)data.projects.push(item);else data.projects[i]=item;renderItems('projects');$('count-projects').textContent=data.projects.length;$('project-editor').classList.add('hidden');await publish();}catch(e){message(e.message,true)}});
$('member-save').addEventListener('click',async()=>{try{const i=Number($('team-index').value),name=$('member-name').value.trim(),role=$('member-role').value.trim();if(!name)throw new Error('Add a team member name.');let image=$('member-src').value.trim();const file=$('member-file').files[0];if(file){message('Uploading profile photo…');image=await upload(file)}if(!image&&i>=0)image=data.team[i].image;if(!image)image='images/logo.jpg';const item={name,role,image};if(i<0)data.team.push(item);else data.team[i]=item;renderItems('team');$('count-team').textContent=data.team.length;$('team-editor').classList.add('hidden');await publish();}catch(e){message(e.message,true)}});
document.addEventListener('click',async e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit){edit.dataset.edit==='team'?editMember(Number(edit.dataset.index)):editProject(Number(edit.dataset.index));}if(del){const type=del.dataset.delete,i=Number(del.dataset.index);if(confirm('Delete '+(type==='team'?'this team member':'this portfolio item')+'?')){data[type].splice(i,1);renderItems(type);$('count-'+(type==='team'?'team':'projects')).textContent=data[type].length;await publish();}}});
function syncSettings(){[['setting-name','name'],['setting-tagline','tagline'],['setting-phone','phone'],['setting-email','email'],['setting-address','address'],['setting-instagram','instagram'],['setting-facebook','facebook'],['setting-whatsapp','whatsapp'],['setting-hero-image','heroImage']].forEach(([id,k])=>{const field=$(id);if(field)data.company[k]=field.value.trim();});}
on('setting-hero-image','input',e=>updateHeroPreview(e.target.value));on('setting-hero-file','change',e=>{const file=e.target.files?.[0];if(file){const reader=new FileReader();reader.onload=()=>updateHeroPreview(String(reader.result));reader.readAsDataURL(file);}});
$('settings-save').addEventListener('click',async()=>{try{const file=$('setting-hero-file')?.files[0];if(file){message('Uploading hero celebration photo…');const path=await upload(file);$('setting-hero-image').value=path;$('setting-hero-file').value='';}syncSettings();await publish();updateHeroPreview(data.company.heroImage);}catch(e){message(e.message,true)}});
async function publish(){try{syncSettings();if(JSON.stringify(data)===savedSnapshot){message('No saved changes detected. Save your project, team member or website information first, then publish.',true);return;}$('save-top').disabled=true;$('save-top').textContent='Publishing…';message('Publishing website content securely…');const content=btoa(unescape(encodeURIComponent(JSON.stringify(data,null,2)+'\\n')));const result=await callPublisher('content/site.json',content,'Update Babisco World website content');if(!result||result.ok!==true)throw new Error('GitHub did not confirm the update. Please try again.');savedSnapshot=JSON.stringify(data);message('GitHub accepted and saved your changes'+(result.commit?' · '+result.commit.slice(0,7):'')+'. The public website may take a short time to refresh.');}catch(e){message('Publish failed: '+e.message,true)}finally{$('save-top').disabled=false;$('save-top').textContent='Publish changes ↗'}}
$('save-top').addEventListener('click',publish);$('disconnect').addEventListener('click',async()=>{await supabase.auth.signOut();session=null;location.reload()});
(async()=>{if(await authorized()){try{await showApp()}catch(e){message(e.message,true)}}})();
})();