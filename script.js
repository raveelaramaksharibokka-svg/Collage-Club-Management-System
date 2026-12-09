(function(){
var KEY="club-demo-v2",MAX=3,STAFF={admin:{u:"admin",p:"admin123",n:"Administrator"},coordinator:{u:"coordinator",p:"coord123",n:"Club Coordinator"}};
function seed(){return{students:[],session:null,student:null,joined:[],regs:[],
clubs:[{id:1,name:"Music Club",cat:"Arts",desc:"Jam sessions, open mics and the annual college band night."},{id:2,name:"Computer Club",cat:"Technology",desc:"Hackathons, coding contests and weekly tech talks."},{id:3,name:"Sports Club",cat:"Sports",desc:"Inter-department tournaments and morning training sessions."},{id:4,name:"Photography Club",cat:"Arts",desc:"Photo walks, editing workshops and campus exhibitions."},{id:5,name:"Dance Club",cat:"Arts",desc:"Classical and contemporary routines for every fest."},{id:6,name:"Literary Club",cat:"Literature",desc:"Debates, poetry nights and creative writing circles."}],
events:[{id:1,name:"Hackathon 24",club:2,date:"2026-11-28",venue:"Computer Lab 2"},{id:2,name:"Open Mic Night",club:1,date:"2026-12-03",venue:"Main Auditorium"},{id:3,name:"Photo Walk",club:4,date:"2026-12-10",venue:"Campus Gardens"},{id:4,name:"Inter-Department Cricket",club:3,date:"2026-12-18",venue:"College Ground"}]}}
var S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!S.clubs)S=seed();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var $=function(i){return document.getElementById(i)};
function esc(t){var d=document.createElement("div");d.textContent=t;return d.innerHTML}
function club(id){return S.clubs.filter(function(c){return c.id===id})[0]}
function fmt(d){return new Date(d+"T00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
var tt;function toast(m){var t=$("toast");t.textContent=m;t.className="show";clearTimeout(tt);tt=setTimeout(function(){t.className=""},2600)}
function needStudent(){if(S.student)return false;toast("Log in as a student to do this.");return true}
function render(){
 var st=S.student;
 if(st){$("sn").value=st.name;$("sr").value=st.roll;$("sb").value=st.branch;$("ss").value=st.section;$("sv").textContent="Saved: "+st.name+" ("+st.roll+")";$("sr").readOnly=true}else{$("sv").textContent="";$("sr").readOnly=false;$("sf").reset()}
 var s="";for(var i=0;i<MAX;i++){var c=S.joined[i]?club(S.joined[i]):null;s+='<div class="seat'+(c?" on":"")+'">'+(c?esc(c.name):"Open seat")+"</div>"}
 $("seats").innerHTML=s;$("seatNote").textContent=S.joined.length+" of "+MAX+" clubs joined";
 var q=$("q").value.trim().toLowerCase(),h="";
 var list=S.clubs.filter(function(c){return !q||(c.name+" "+c.cat).toLowerCase().indexOf(q)>-1});
 list.forEach(function(c){var j=S.joined.indexOf(c.id)>-1;h+='<div class="card club"><span class="chip">'+esc(c.cat)+"</span><h3>"+esc(c.name)+"</h3><p>"+esc(c.desc)+'</p><button class="btn'+(j?" alt":"")+'" data-j="'+c.id+'">'+(j?"Joined (tap to leave)":"Join club")+"</button></div>"});
 $("clubGrid").innerHTML=h||'<p class="msg">No clubs match your search.</p>';
 h="";S.events.slice().sort(function(a,b){return a.date<b.date?-1:1}).forEach(function(e){var r=S.regs.indexOf(e.id)>-1,c=club(e.club);h+='<div class="card ev"><div><h3>'+esc(e.name)+"</h3><p>"+esc(c?c.name:"Club")+" · "+fmt(e.date)+" · "+esc(e.venue)+'</p></div><button class="btn" data-r="'+e.id+'"'+(r?" disabled":"")+">"+(r?"Registered":"Register now")+"</button></div>"});
 $("evGrid").innerHTML=h||'<p class="msg">No upcoming events yet.</p>';
 $("ec").innerHTML=S.clubs.map(function(c){return'<option value="'+c.id+'">'+esc(c.name)+"</option>"}).join("");
 h="";S.students.forEach(function(st){st.joined.forEach(function(id){var c=club(id);if(c)h+="<tr><td>"+esc(st.name)+"</td><td>"+esc(st.roll)+"</td><td>"+esc(st.branch+" / "+st.section)+"</td><td>"+esc(c.name)+"</td></tr>"})});
 $("mt").innerHTML=h||'<tr><td colspan="4">No memberships yet.</td></tr>';
 h="";S.students.forEach(function(st){st.regs.forEach(function(id){var e=S.events.filter(function(x){return x.id===id})[0];if(!e)return;var c=club(e.club);h+="<tr><td>"+esc(st.name)+"</td><td>"+esc(e.name)+"</td><td>"+esc(c?c.name:"")+"</td><td>"+fmt(e.date)+"</td><td>"+esc(e.venue)+"</td></tr>"})});
 $("rt").innerHTML=h||'<tr><td colspan="5">No registrations yet.</td></tr>';
}
$("sf").addEventListener("submit",function(ev){ev.preventDefault();if(!S.student){toast("Log in as a student to do this.");return}Object.assign(S.student,{name:$("sn").value.trim(),branch:$("sb").value.trim(),section:$("ss").value.trim()});save();render();route();toast("Student details saved.")});
$("q").addEventListener("input",render);
$("clubGrid").addEventListener("click",function(ev){var b=ev.target.closest("[data-j]");if(!b||needStudent())return;var id=+b.dataset.j,i=S.joined.indexOf(id);
 if(i>-1){S.joined.splice(i,1);toast("You left "+club(id).name+".")}
 else if(S.joined.length>=MAX){toast("Limit reached: you can join a maximum of 3 clubs.");return}
 else{S.joined.push(id);toast("You joined "+club(id).name+".")}
 save();render()});
$("evGrid").addEventListener("click",function(ev){var b=ev.target.closest("[data-r]");if(!b||needStudent())return;S.regs.push(+b.dataset.r);save();render();toast("Event registration recorded.")});
$("cf").addEventListener("submit",function(ev){ev.preventDefault();S.clubs.push({id:Date.now(),name:$("cn").value.trim(),cat:$("cc").value,desc:$("cd").value.trim()});save();render();ev.target.reset();toast("Club added.")});
$("ef").addEventListener("submit",function(ev){ev.preventDefault();var d=$("ed").value,v=$("ev").value.trim();
 var clash=S.events.filter(function(e){return e.date===d&&e.venue.toLowerCase()===v.toLowerCase()})[0];
 if(clash){$("ee").textContent=clash.name+" already uses "+v+" on "+fmt(d)+". Choose another date or venue.";return}
 $("ee").textContent="";S.events.push({id:Date.now(),name:$("en").value.trim(),club:+$("ec").value,date:d,venue:v});save();render();ev.target.reset();toast("Event added.")});
$("reset").addEventListener("click",function(){S=seed();save();attach();render();route();toast("Demo data reset. Log in again.")});
function route(){var s=S.session,n=location.hash.slice(1)||"home",a=n==="admin";if(s&&a&&s.role==="student"){location.hash="#home";return}
 document.body.className=(a?"admin ":"")+(s?"in r-"+s.role:"out");
 $("who").textContent=s?(s.role==="student"&&S.student?S.student.name:s.name)+" · "+s.role:"";
 document.querySelectorAll("nav a").forEach(function(l){if(l.dataset.n===(a?"admin":(n==="clubs"||n==="events"?n:"home")))l.setAttribute("aria-current","page");else l.removeAttribute("aria-current")});
 if(a)window.scrollTo(0,0);else{var t=$(n);if(t)t.scrollIntoView()}}
var role="student",step=1,dlg=$("mreg");
function attach(){var s=S.session;S.student=null;S.joined=[];S.regs=[];if(s&&s.role==="student"){var r=S.students.filter(function(x){return x.roll===s.roll})[0];if(r){S.student=r;S.joined=r.joined;S.regs=r.regs}else S.session=null}}
function start(sess){S.session=sess;save();attach();$("lf").reset();$("le").textContent="";location.hash=sess.role==="student"?"#home":"#admin";render();route()}
function setRole(r){role=r;document.querySelectorAll("#roles button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.r===r))});$("lidl").textContent=r==="student"?"Roll number":"Username";$("newst").hidden=r!=="student";$("lhint").textContent=r==="student"?"New here? Create a student account to get started.":"Demo account: "+STAFF[r].u+" / "+STAFF[r].p;$("le").textContent=""}
document.querySelectorAll("#roles button").forEach(function(b){b.onclick=function(){setRole(b.dataset.r)}});
setRole("student");
$("lf").addEventListener("submit",function(ev){ev.preventDefault();var id=$("lid").value.trim().toLowerCase(),pw=$("lpw").value,sess=null;
 if(role==="student"){var r=S.students.filter(function(x){return x.roll.toLowerCase()===id&&x.pw===pw})[0];if(r)sess={role:"student",roll:r.roll,name:r.name}}
 else{var a=STAFF[role];if(id===a.u&&pw===a.p)sess={role:role,name:a.n}}
 if(!sess){$("le").textContent="Those details don’t match. Check your "+(role==="student"?"roll number":"username")+" and password.";return}
 start(sess)});
$("out").onclick=function(){S.session=null;save();attach();location.hash="";render();route()};
function checked(){return Array.prototype.map.call(document.querySelectorAll("#mpicks input:checked"),function(i){return+i.value})}
function limit(){var n=checked().length;document.querySelectorAll("#mpicks input").forEach(function(i){i.disabled=!i.checked&&n>=MAX})}
function paintPicks(){var keep=checked();$("mpicks").innerHTML=S.clubs.map(function(c){return'<label class="pick"><input type="checkbox" value="'+c.id+'"'+(keep.indexOf(c.id)>-1?" checked":"")+'><span>'+esc(c.name)+" <small>"+esc(c.cat)+"</small></span></label>"}).join("");limit()}
function paintReview(){var cl=checked().map(function(id){return club(id).name});$("mrev").innerHTML="<p><b>"+esc($("mname").value)+"</b><br>Roll "+esc($("mroll").value)+" · "+esc($("memail").value)+"<br>"+esc($("mbranch").value)+" / "+esc($("msec").value.toUpperCase())+" · Year "+esc($("myear").value)+"<br>Clubs: "+(cl.length?esc(cl.join(", ")):"none yet")+"</p>"}
function showStep(n){step=n;document.querySelectorAll(".rs").forEach(function(e){e.hidden=+e.dataset.s!==n});$("mstep").textContent="Step "+n+" of 4";document.querySelectorAll("#mbar i").forEach(function(b,i){b.className=i<n?"on":""});$("mback").style.visibility=n>1?"visible":"hidden";$("mnext").textContent=n===4?"Create account":"Next"}
function stepOK(n){var els=document.querySelectorAll('.rs[data-s="'+n+'"] input,.rs[data-s="'+n+'"] select');for(var i=0;i<els.length;i++){if(!els[i].checkValidity()){els[i].reportValidity();return false}}
 if(n===1){var roll=$("mroll").value.trim().toLowerCase();if(S.students.some(function(x){return x.roll.toLowerCase()===roll})){$("merr").textContent="That roll number is already registered. Log in instead.";return false}$("merr").textContent=""}
 return true}
function finish(){var rec={name:$("mname").value.trim(),roll:$("mroll").value.trim(),email:$("memail").value.trim(),pw:$("mpw").value,branch:$("mbranch").value,section:$("msec").value.trim().toUpperCase(),year:$("myear").value,joined:checked(),regs:[]};S.students.push(rec);dlg.close();start({role:"student",roll:rec.roll,name:rec.name});toast("Welcome, "+rec.name+"! Your account is ready.")}
$("newst").onclick=function(){$("mf").reset();$("mpicks").innerHTML="";$("merr").textContent="";showStep(1);dlg.showModal()};
$("mnext").onclick=function(){if(!stepOK(step))return;if(step<4){var n=step+1;if(n===3)paintPicks();if(n===4)paintReview();showStep(n)}else finish()};
$("mback").onclick=function(){if(step>1)showStep(step-1)};
$("mcancel").onclick=function(){dlg.close()};
$("mpicks").addEventListener("change",limit);
$("mf").addEventListener("submit",function(ev){ev.preventDefault();$("mnext").click()});
window.addEventListener("hashchange",route);attach();render();route();
})();
