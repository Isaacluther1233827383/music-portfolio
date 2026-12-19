'use strict';
const $ = (selector, base = document) => base.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const clock = time => Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2,'0');
const filmById = id => films.find(f => f.id === id);
const join = (...words) => words.filter(Boolean).join(' · ');
const dialog = $('#screen');
const video = $('video');
const feature = $('.feature');
const featureBtn = $('.feature-play');
const poster = $('.portrait');
const media = id => 'media/' + id;
const btn = (parent,label,fn) => {
  const b = document.createElement('button');
  b.type='button';
  b.setAttribute('aria-label',label);
  b.addEventListener('click',fn);
  parent.append(b);
  return b;
};

function stopOthers(active) {
  document.querySelectorAll('video,audio').forEach(item => {
    if(item !== active && !item.paused) item.pause();
  });
}
document.addEventListener('play', event => {
  if(event.target instanceof HTMLMediaElement) stopOthers(event.target);
},true);
window.addEventListener('pagehide',()=>stopOthers(null));

function showFilm(id){
  const film = filmById(id);
  stopOthers(video);
  dialog.classList.toggle('vertical', !!film.tall);
  $('#film-title').textContent=film.title;
  $('#film-detail').textContent=join(film.instrument,film.detail,clock(film.duration));
  $('#film-note').hidden=!film.note;
  $('#film-note').textContent=film.note || '';
  $('.message',dialog).textContent='';
  video.replaceChildren();
  if(film.captions) {
    const captions = document.createElement('track');
    Object.assign(captions,{kind:'captions',label:'English',srclang:'en',src:film.captions});
    video.append(captions);
  }
  video.poster=media(id)+'.jpg';
  video.src=media(id)+'.mp4';
  dialog.showModal();
  video.play().catch(()=>{ /* Native controls remain available if playback is gated. */ });
}
video.addEventListener('error',()=>{
  if(video.hasAttribute('src')) $('.message',dialog).textContent='This video couldn’t load. Close the player and try again.';
});
$('#dismiss').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const bounds=dialog.getBoundingClientRect();
  if(event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom)dialog.close();
});
dialog.addEventListener('close',()=>{
  video.pause();
  video.removeAttribute('src');
  video.replaceChildren();
  video.load();
});
document.addEventListener('click',e=>{
  const trigger=e.target.closest('button[data-film]');
  if(trigger)showFilm(trigger.dataset.film);
});

// The three featured shots change only when a visitor selects one.
function pickFeature(id){
  const film=filmById(id);
  feature.dataset.id=id;
  featureBtn.dataset.film=id;
  featureBtn.setAttribute('aria-label','Play '+film.title);
  $('.now-title').textContent=film.title;
  $('.now-meta').textContent=join(film.instrument,clock(film.duration));
  poster.src=media(id==='rain-drops'?'isaac-luther':id)+'.jpg';
  poster.alt=film.alt;
  for(const b of $('.selectors').children)b.setAttribute('aria-pressed',b.dataset.pick===id);
}
features.forEach(id=>{
  const b=btn($('.selectors'),'Show '+filmById(id).title,()=>pickFeature(id));
  b.dataset.pick=id;
});
pickFeature(features[0]);

for(const film of films) {
  const card=document.createElement('button');
  card.type='button';
  card.className='card';
  card.dataset.film=film.id;
  card.setAttribute('aria-label',join('Play '+film.title,film.instrument,film.detail,clock(film.duration)));
  card.innerHTML='<span class="frame"><img loading="lazy" alt=""><span class="circle">'+icon('play')+'</span><time></time></span><span class="card-title"></span><span class="card-meta"></span>';
  $('.frame img',card).src=media(film.id)+'.jpg';
  $('time',card).textContent=clock(film.duration);
  $('.card-title',card).textContent=film.title;
  $('.card-meta',card).textContent=join(film.instrument, film.detail || (film.studio ? 'Studio session' : ''));
  $(film.studio?'#sessions':'#concerts').append(card);
}
const filters=$('.filters');
for(const category of new Set(['All',...films.filter(f=>!f.studio).map(f=>f.category)])){
  const button=btn(filters,category,()=>{
    for(const item of filters.children)item.setAttribute('aria-pressed',item===button);
    for(const card of $('#concerts').children){
      card.hidden=category!=='All' && filmById(card.dataset.film).category!==category;
      if(!card.hidden && !reducedMotion.matches && card.animate)
        card.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
    }
  });
  button.textContent=category;
  button.setAttribute('aria-pressed',category==='All');
  button.setAttribute('aria-controls','concerts');
}

function addTrack(track){
  const entry=document.createElement('article');
  entry.className='track';
  entry.innerHTML='<div class="track-name"><button class="track-play" type="button"></button><div><h3></h3><p class="artist"></p></div></div>'+
    '<div class="listen"><div class="wave"><canvas aria-hidden="true"></canvas><input type="range" min="0" value="0" step="0.01"></div><div class="clock"><span class="position">0:00</span><span class="version"></span><span class="length"></span></div></div>'+
    '<p class="note"></p><p class="credits"><strong>My credits</strong><span></span></p><audio preload="none" controlslist="nodownload"></audio><p class="message" role="alert"></p>';
  $('#songs').append(entry);
  $('h3',entry).textContent=track.title;
  $('.artist',entry).textContent=track.artist;
  $('.version',entry).textContent=track.version || '';
  $('.note',entry).textContent=track.note;
  $('.credits span',entry).textContent=track.credits;
  const audio=$('audio',entry), play=$('.track-play',entry), seek=$('input',entry);
  const canvas=$('canvas',entry), ctx=canvas.getContext('2d');
  const peaks=waveforms[track.id];
  const position=$('.position',entry), length=$('.length',entry);
  const message=$('.message',entry);
  let duration=track.seconds, pending=null, bars=[], frameRequest;
  length.textContent=clock(Math.round(duration));
  seek.setAttribute('aria-label','Seek through '+track.title);
  seek.max=duration;
  audio.src=media(track.id)+'.m4a';
  function size(){
    const width=canvas.clientWidth, height=canvas.clientHeight;
    const scale=Math.min(3,window.devicePixelRatio||1);
    canvas.width=Math.round(width*scale);
    canvas.height=Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    bars=[];
    const count=Math.min(peaks.length,Math.max(1,Math.floor(width/4)));
    const step=width/count;
    for(let i=0;i<count;i++){
      const from=Math.floor(i*peaks.length/count), to=Math.floor((i+1)*peaks.length/count);
      const samples=peaks.slice(from,to);
      const level=samples.reduce((a,b)=>a+b,0)/samples.length;
      const h=Math.max(2,level*height/100);
      bars.push([i*step,(height-h)/2,Math.max(1,step-1.55),h]);
    }
    draw();
  }
  function draw(){
    const now=pending??audio.currentTime;
    const progress=now/duration*canvas.clientWidth;
    ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
    for(const bar of bars){
      ctx.fillStyle=bar[0]<progress?'#efbe93':'#a6a69b';
      ctx.fillRect(...bar);
    }
    ctx.fillStyle='#f6e2cf';
    ctx.fillRect(Math.min(progress,canvas.clientWidth-2),0,2,canvas.clientHeight);
    seek.value=now;
    const label=clock(now);
    if(position.textContent!==label)position.textContent=label;
    seek.setAttribute('aria-valuetext',label+' of '+length.textContent);
  }
  function tick(){
    cancelAnimationFrame(frameRequest);
    draw();
    if(!audio.paused)frameRequest=requestAnimationFrame(tick);
  }
  function state(){
    play.innerHTML=icon(audio.paused?'play':'pause');
    play.setAttribute('aria-label',(audio.paused?'Play ':'Pause ')+track.title);
    tick();
  }
  play.onclick=()=>{
    if(!audio.paused){audio.pause();return;}
    stopOthers(audio);
    message.textContent='';
    if(audio.error)audio.load();
    if(audio.ended || audio.currentTime>=duration-.015)audio.currentTime=0;
    audio.play().catch(e=>{if(e.name!=='AbortError')message.textContent='Playback didn’t start. Please try again.';});
  };
  audio.onloadedmetadata=()=>{
    if(Number.isFinite(audio.duration)){
      duration=audio.duration;
      seek.max=duration;
      length.textContent=clock(Math.round(duration));
    }
    if(pending!==null){audio.currentTime=Math.min(pending,duration);pending=null;}
    draw();
  };
  seek.oninput=()=>{
    const next=Number(seek.value);
    if(audio.readyState>=1)audio.currentTime=next;
    else{
      const mustLoad=pending===null;
      pending=next;
      if(mustLoad && audio.paused)audio.load();
    }
    draw();
  };
  seek.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      seek.value=Number(seek.value)+(['ArrowRight','ArrowUp'].includes(e.key)?5:-5);
      seek.oninput();
    }
  };
  audio.onplay=audio.onpause=audio.onended=state;
  audio.onseeked=draw;
  audio.onerror=()=>{message.textContent='This recording couldn’t load. Press play to retry.';pending=null;state();};
  new ResizeObserver(size).observe(canvas);
  size();state();
}
tracks.forEach(addTrack);
