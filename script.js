 /* =====================================================================
   Gifly. Works in two modes:
   1) DEMO mode (default): built-in animated reactions, no internet needed.
   2) LIVE mode: paste a free GIPHY API key (developers.giphy.com) in the
      "Connect GIPHY" box on the Explore page, or set GIPHY_KEY below.
      GIPHY's terms require "Powered by GIPHY" attribution (shown in the footer
      and the LIVE badge) and that you don't hide the GIPHY branding.
   ===================================================================== */
var GIPHY_KEY="";                        // optional: put your key here instead
var API="https://api.giphy.com/v1/";
var PAGE=24;

var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function say(m){var t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(say.t);say.t=setTimeout(function(){t.hidden=true},2200)}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
var KEY=ls("gifly_key")||GIPHY_KEY||"";
var FAV=[];try{FAV=JSON.parse(ls("gifly_fav")||"[]")}catch(e){FAV=[]}
if(!Array.isArray(FAV))FAV=[];
function saveFav(){ls("gifly_fav",JSON.stringify(FAV))}

/* ---------- demo library: animated reactions ---------- */
var ANIM=["bounce","spin","shake","pulse","float","wiggle","flip","zoom"];
var GRAD=[["#ff5ca8","#8a5cff"],["#00ccff","#8a5cff"],["#00ff99","#00ccff"],["#ffd23f","#ff5ca8"],["#8a5cff","#2b1a80"],["#ff8a5c","#ff5ca8"],["#00c9a7","#2b6cff"],["#f857a6","#ff5858"]];
var D=[["LOL","😂","laugh funny haha lol happy"],["Love it","😍","love heart crush like"],["Mind blown","🤯","wow shocked amazing surprise"],["Party time","🥳","party celebrate birthday happy dance"],["Thumbs up","👍","yes good ok approve thanks"],["Popcorn","🍿","movie popcorn watch cinema snack film"],["Movie night","🎬","movie film cinema watch night action"],["Clapping","👏","applause clap bravo congrats good"],["Crying","😭","sad cry tears sorry"],["Cool","😎","cool sunglasses swag nice"],["Fire","🔥","fire hot lit awesome"],["Hello","👋","hi hello wave bye greeting"],["Facepalm","🤦","facepalm fail oops mistake"],["Thinking","🤔","think hmm confused question"],["High five","🙌","yay hooray celebrate high five win"],["Sleepy","😴","sleep tired bored night"],["Dancing","💃","dance party music happy"],["Ghost","👻","ghost spooky scary halloween"],["Rocket","🚀","rocket launch space go fast"],["Winner","🏆","win winner trophy champion sports"],["Kitty","🐱","cat kitty cute animal pet"],["Puppy","🐶","dog puppy cute animal pet"],["Pizza","🍕","pizza food hungry eat yum"],["Coffee","☕","coffee morning tea sleepy"],["Rain","🌧️","rain sad weather mood"],["Football","⚽","football soccer sports goal"],["Gaming","🎮","game gaming play controller"],["Hug","🤗","hug love care thanks"],["Angry","😡","angry mad rage upset"],["Shrug","🤷","shrug idk dunno whatever"],["Oscar night","🌟","movie film star award cinema celebrate"],["Plot twist","😱","movie shock twist scary surprise film"]];
var DEMO=D.map(function(d,i){return {id:"d"+i,demo:1,title:d[0],em:d[1],tags:d[2].split(" "),anim:ANIM[i%ANIM.length],g:GRAD[i%GRAD.length],h:150+((i*53)%130)}});
var SUGGEST=["happy","love","movie","popcorn","party","dance","cat","dog","sports","game","food","sad","wow","thanks"];
var CATS=[["Reactions","reactions","1529156069898-49953e39b3ac"],["Movies","movie","1489599849927-2ee91cede3ba"],["Animals","animal","1474511320723-9a56873867b5"],["Sports","sports","1461896836934-ffe607ba8211"],["Food","food","1504674900247-0877df9cc836"],["Love","love","1518199266791-5375a83190b7"],["Celebrate","party","1530103862676-de8c9debad1d"],["Gaming","game","1542751371-adc38448a05e"]];
var IMG=function(id,w,h){return "https://images.unsplash.com/photo-"+id+"?auto=format&fit=crop&w="+w+"&h="+h+"&q=70"};

/* ---------- data layer ---------- */
function norm(it){var im=it.images||{},fw=im.fixed_width||im.original||{},big=im.downsized_medium||im.original||fw;
  return {id:it.id,title:(it.title||"GIF").trim()||"GIF",src:fw.url,w:+fw.width||200,h:+fw.height||200,full:big.url,orig:(im.original||big).url,page:it.url||""}}
function demoQuery(q,off){
  var t=q.toLowerCase().split(/\s+/).filter(Boolean),l=DEMO.filter(function(d){return !t.length||t.some(function(w){return d.title.toLowerCase().indexOf(w)>-1||d.tags.some(function(x){return x.indexOf(w)===0||w.indexOf(x)===0&&x.length>2})})});
  return {items:l.slice(off,off+PAGE),total:l.length};
}
function fetchJson(path,params){
  var u=API+path+"?api_key="+encodeURIComponent(KEY);for(var k in params)u+="&"+k+"="+encodeURIComponent(params[k]);
  return fetch(u).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()});
}
function query(q,off,rating){
  if(!KEY)return Promise.resolve(demoQuery(q,off));
  var p={limit:PAGE,offset:off,rating:rating||"g"};
  var req=q?fetchJson("gifs/search",Object.assign({q:q,lang:"en"},p)):fetchJson("gifs/trending",p);
  return req.then(function(d){return {items:(d.data||[]).map(norm).filter(function(x){return x.src}),total:(d.pagination&&d.pagination.total_count)||0}});
}

/* ---------- rendering ---------- */
function isFav(id){return FAV.some(function(f){return f.id===id})}
function tile(it){
  var on=isFav(it.id),heart='<button class="fv'+(on?' on':'')+'" data-fav="'+esc(it.id)+'" aria-label="'+(on?'Remove from':'Add to')+' favorites">'+(on?'♥':'♡')+'</button>';
  if(it.demo)return '<div class="g demo" role="button" tabindex="0" data-id="'+it.id+'" aria-label="'+esc(it.title)+'" style="background:linear-gradient(135deg,'+it.g[0]+','+it.g[1]+');height:'+it.h+'px">'+heart+'<span class="em a-'+it.anim+'">'+it.em+'</span><b>'+esc(it.title.toUpperCase())+'</b></div>';
  return '<div class="g" role="button" tabindex="0" data-id="'+esc(it.id)+'" aria-label="'+esc(it.title)+'">'+heart+'<img src="'+esc(it.src)+'" alt="'+esc(it.title)+'" loading="lazy" width="'+it.w+'" height="'+it.h+'" data-e="🎞️"></div>';
}
var cache={};
function remember(items){items.forEach(function(i){cache[i.id]=i})}
function find(id){return cache[id]||FAV.filter(function(f){return f.id===id})[0]}

/* ---------- explore state ---------- */
var st={q:"",off:0,total:0,items:[],busy:false,ran:false};
function setMode(){var live=!!KEY;$("mode").textContent=live?"LIVE · Powered by GIPHY":"DEMO · animated reactions";$("mode").className="badge"+(live?" live":"")}
function run(q,append){
  if(st.busy)return;st.busy=true;st.ran=true;if(!append){st.q=q;st.off=0;st.items=[];$("grid").innerHTML=""}
  $("status").textContent="Loading…";$("more").hidden=true;
  $("rTitle").textContent=q?"Results for “"+q+"”":"Trending";
  query(st.q,st.off,$("rate").value).then(function(r){return r},function(err){
    say(KEY?"Couldn’t reach GIPHY. Showing demo reactions.":"Something went wrong");return demoQuery(st.q,st.off);
  }).then(function(r){
    remember(r.items);st.items=st.items.concat(r.items);st.off+=r.items.length;st.total=r.total;
    $("grid").insertAdjacentHTML("beforeend",r.items.map(tile).join(""));
    $("status").textContent=st.items.length?"":"No GIFs found for “"+st.q+"”. Try “happy”, “movie” or “dance”.";
    $("more").hidden=!(r.items.length&&st.off<st.total);st.busy=false;
  });
}
function go(q){$("eq").value=q||"";$("hq").value=q||"";if(location.hash!=="#explore")location.hash="#explore";run(q||"",false)}
$("eForm").addEventListener("submit",function(e){e.preventDefault();hideSug();run($("eq").value.trim(),false)});
$("rate").addEventListener("change",function(){run(st.q,false)});
$("more").onclick=function(){run(st.q,true)};
$("hForm").addEventListener("submit",function(e){e.preventDefault();go($("hq").value.trim())});

/* ---------- suggestions ---------- */
var sugT=null;
function hideSug(){$("sug").hidden=true}
function showSug(list){$("sug").innerHTML=list.map(function(s){return '<button type="button" data-s="'+esc(s)+'">🔍 '+esc(s)+'</button>'}).join("");$("sug").hidden=!list.length}
$("eq").addEventListener("input",function(){
  clearTimeout(sugT);var v=$("eq").value.trim();if(v.length<2)return hideSug();
  sugT=setTimeout(function(){
    if(KEY)fetchJson("gifs/search/tags",{q:v,limit:6}).then(function(d){showSug((d.data||[]).map(function(x){return x.name}))},hideSug);
    else{var l=SUGGEST.concat(DEMO.reduce(function(a,d){return a.concat(d.tags)},[])).filter(function(w,i,a){return a.indexOf(w)===i&&w.indexOf(v.toLowerCase())===0}).slice(0,6);showSug(l)}
  },220);
});
$("sug").addEventListener("click",function(e){var b=e.target.closest("[data-s]");if(b){$("eq").value=b.dataset.s;hideSug();run(b.dataset.s,false)}});
document.addEventListener("click",function(e){if(!e.target.closest(".sw"))hideSug()});

/* ---------- home ---------- */
$("hTrend").innerHTML='<span>Try:</span>'+["happy","movie","popcorn","dance","cat","party"].map(function(w){return '<button type="button" data-q="'+w+'">'+w+'</button>'}).join("");
$("cats").innerHTML=CATS.map(function(c){return '<button class="ct" data-q="'+c[1]+'"><img src="'+IMG(c[2],500,375)+'" alt="'+c[0]+' GIFs" loading="lazy" data-e="🎞️"><span>'+c[0]+'</span></button>'}).join("");
function drawHome(){query("",0,"g").then(function(r){return r},function(){return demoQuery("",0)}).then(function(r){remember(r.items);$("hGrid").innerHTML=r.items.slice(0,12).map(tile).join("")})}

/* ---------- favorites ---------- */
function drawFav(){
  $("fGrid").innerHTML=FAV.map(tile).join("");$("fEmpty").hidden=!!FAV.length;
  $("navCnt").hidden=!FAV.length;$("navCnt").textContent=FAV.length;
}
function toggleFav(id){
  var i=FAV.map(function(f){return f.id}).indexOf(id);
  if(i>-1){FAV.splice(i,1);say("Removed from favorites")}else{var it=find(id);if(!it)return;FAV.unshift(it);say("Saved to favorites ♥")}
  saveFav();syncHearts();drawFav();if(cur)paintModal();
}
function syncHearts(){document.querySelectorAll("[data-fav]").forEach(function(b){var on=isFav(b.dataset.fav);b.classList.toggle("on",on);b.textContent=on?"♥":"♡"})}

/* ---------- details modal ---------- */
var cur=null;
function paintModal(){var on=isFav(cur.id);$("dFav").textContent=on?"♥ Saved":"♡ Favorite"}
function openGif(id){
  var it=find(id);if(!it)return;cur=it;$("dTitle").textContent=it.title;
  $("dView").innerHTML=it.demo?'<div class="g demo" style="cursor:default;margin:0;border-radius:0;background:linear-gradient(135deg,'+it.g[0]+','+it.g[1]+')"><span class="em a-'+it.anim+'">'+it.em+'</span><b>'+esc(it.title.toUpperCase())+'</b></div>':'<img src="'+esc(it.full||it.src)+'" alt="'+esc(it.title)+'" data-e="🎞️">';
  var tags=it.demo?it.tags:(st.q?[st.q]:[]);$("dTags").innerHTML=tags.slice(0,6).map(function(t){return '<button data-q="'+esc(t)+'">#'+esc(t)+'</button>'}).join("");
  $("dOpen").hidden=it.demo||!it.orig;if(!it.demo)$("dOpen").href=it.orig;
  paintModal();$("dm").hidden=false;document.body.style.overflow="hidden";
}
function closeGif(){$("dm").hidden=true;cur=null;document.body.style.overflow=""}
$("dx").onclick=closeGif;$("dm").addEventListener("click",function(e){if(e.target===$("dm"))closeGif()});
$("dFav").onclick=function(){toggleFav(cur.id)};
$("dCopy").onclick=function(){
  var txt=cur.demo?cur.em+" "+cur.title+" (demo reaction)":(cur.page||cur.orig);
  if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){say(cur.demo?"Copied the reaction text":"Link copied!")},function(){say("Couldn’t copy")});else say("Couldn’t copy");
};
$("dShare").onclick=function(){var d={title:cur.title,text:cur.title+" GIF",url:cur.demo?location.href:(cur.page||cur.orig)};if(navigator.share)navigator.share(d).catch(function(){});else $("dCopy").click()};

/* ---------- global clicks ---------- */
document.addEventListener("click",function(e){
  var t=e.target,b;
  if(b=t.closest("[data-fav]")){e.stopPropagation();toggleFav(b.dataset.fav);return}
  if(b=t.closest("[data-id]")){openGif(b.dataset.id);return}
  if(b=t.closest("[data-q]")){if(t.closest("#dm"))closeGif();if(b.tagName==="A")e.preventDefault();go(b.dataset.q);return}
  if(nav.classList.contains("open")&&!t.closest("#nav"))closeNav();
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape"){if(!$("dm").hidden)closeGif();else{closeNav();hideSug()}}
  if((e.key==="Enter"||e.key===" ")&&e.target.dataset&&e.target.dataset.id&&e.target.classList.contains("g")){e.preventDefault();openGif(e.target.dataset.id)}
});

/* ---------- API key box ---------- */
$("keySave").onclick=function(){var v=$("key").value.trim();if(v.length<10)return say("That doesn’t look like a GIPHY API key");KEY=v;ls("gifly_key",v);$("key").value="";$("conn").open=false;setMode();say("GIPHY connected");cache={};run("",false);drawHome()};
$("keyClear").onclick=function(){KEY="";ls("gifly_key",null);setMode();say("Back to demo mode");cache={};run("",false);drawHome()};

/* ---------- contact, images, menu, routing ---------- */
$("cs").onclick=function(){location.href="mailto:hello@gifly.example?subject="+encodeURIComponent("Message from "+($("cn").value||"website"))+"&body="+encodeURIComponent($("ct").value)};
document.addEventListener("error",function(e){
  var im=e.target;if(im.tagName!=="IMG"||im.dataset.failed)return;im.dataset.failed=1;
  im.src="data:image/svg+xml;utf8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#2a2a5a"/><text x="200" y="175" font-size="90" text-anchor="middle">'+(im.dataset.e||"🎞️")+'</text></svg>');
},true);
var bg=$("bg"),nav=$("nav");
function closeNav(){nav.classList.remove("open");bg.classList.remove("open");bg.setAttribute("aria-expanded","false");document.body.classList.remove("menu-open")}
bg.onclick=function(e){e.stopPropagation();var o=nav.classList.toggle("open");bg.classList.toggle("open",o);document.body.classList.toggle("menu-open",o);bg.setAttribute("aria-expanded",o)};
window.addEventListener("resize",function(){if(window.innerWidth>780)closeNav()});
var first=true;
function route(){
  var p=(location.hash||"#home").slice(1);if(["home","explore","favorites","about","contact"].indexOf(p)<0)p="home";
  document.body.dataset.page=p;document.querySelectorAll("nav.links a").forEach(function(a){a.classList.toggle("on",a.dataset.p===p)});closeNav();window.scrollTo(0,0);
  if(p==="explore"&&!st.ran)run(st.q,false);
}
window.addEventListener("hashchange",route);
$("yr").textContent=new Date().getFullYear();
setMode();drawFav();drawHome();route();