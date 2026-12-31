'use strict';
const $=id=>document.getElementById(id), a=$('audio'), sheet=$('sheet'), grid=30/185, off=.218-6*grid,sec=k=>Math.max(0,off+k*grid),dur=176.32;
const names='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' '),name=m=>names[m%12]+(Math.floor(m/12)-1);
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),on=(id,v)=>$(id).classList.toggle('on',v),click=(id,f)=>$(id).onclick=f;
let A=0,B=sec(24),looping=false,following=true,selected=-1,marking=false,first=-1,source='mix',singing=false,stream,mc,an,dc,gain,osc,token=0;
let edits={};try{edits=JSON.parse(localStorage.phraseDec31LS||'{}')}catch{}
let words={};try{words=JSON.parse(localStorage.wordsDec31LS||'{}')}catch{}
const lyric=i=>words[i]??notes[i][5];
const sections=[[0,'Intro'],[60,'Verse 1'],[156,'Pre-chorus'],[246,'Chorus 1'],[354,'Refrain'],[396,'Verse 2'],[486,'Chorus 2'],[594,'Refrain'],[684,'Instrumental'],[732,'Bridge'],[782,'Bridge II'],[870,'Final chorus'],[978,'Outro']];
const cuts=[60,72,84,108,120,130,156,168,180,204,228,246,264,288,312,322,334,354,372,396,408,420,444,456,468,486,504,528,552,562,574,594,606,630,654,732,746,782,804,828,838,850,862,870,888,912,936,946,958,978,990,1002,1011,1032,1046,1062];
let visible=-1;
function showLyric(i,t){
 let j=i>=0?i:notes.findIndex(n=>n[3]>t);
 if(j<0||notes[j][3]-t>3.5){if(visible!==-2){$('lyric').replaceChildren();let b=document.createElement('button');b.textContent=j<0?'↺ First line':'Next vocal → '+fmt(notes[j][3]);b.onclick=()=>seek(notes[j<0?0:j][3]-.18);$('lyric').append(b);visible=-2}return}
 let g=cuts.filter(k=>k<=notes[j][0]).length-1;
 if(g!==visible){visible=g;$('lyric').replaceChildren();notes.forEach(([u],k)=>{
 if(u<cuts[g]||u>=(cuts[g+1]??Infinity)||!lyric(k))return;
 const b=document.createElement('button');b.textContent=lyric(k).replace(/-$/,'');b.classList.toggle('space',!lyric(k).endsWith('-'));b.classList.toggle('uncertain',/[?…]/.test(lyric(k)));b.dataset.i=k;b.onclick=()=>choose(k);$('lyric').append(b)
 })}
 let h=i;while(h>0&&!lyric(h))h--;
 for(let b of $('lyric').children)b.classList.toggle('lit',+b.dataset.i===h)
}
const midi=i=>edits[i]??notes[i][2], target=t=>notes.findIndex(n=>n[3]<=t&&n[4]>t);
const urls={};function src(key){if(!window.embedded)return key+'.mp3';return urls[key]??=URL.createObjectURL(new Blob([Uint8Array.from(atob(window.embedded[key]),c=>c.charCodeAt(0))],{type:'audio/mpeg'}))}
a.src=src(source);a.preservesPitch=true;
const say=s=>$('msg').textContent=s;
function play(){say('');a.play().catch(e=>{if(e.name!='AbortError')say('Playback failed · '+e.message)})}
function toggle(){if(!a.paused)a.pause();else{if(looping&&(a.currentTime<A||a.currentTime>=B))a.currentTime=A;play()}}
a.onplay=()=>{$('play').textContent='Ⅱ Pause';dc?.resume();mc?.resume();last=-1};
a.onpause=()=>{$('play').textContent='▶ Play'};
click('play',toggle);click('back',()=>seek(Math.max(0,a.currentTime-5)));
function seek(t){if(looping&&(t<A||t>=B))setLoop(false);a.currentTime=Math.min(t,dur);last=-1;follow(true)}
function speed(){a.defaultPlaybackRate=a.playbackRate=+$('speed').value/100;$('speedVal').textContent=$('speed').value+'%'}
$('speed').oninput=speed;click('speedVal',()=>{$('speed').value=100;speed()});
for(let btn of $('sources').children)btn.onclick=()=>{
 const pos=a.currentTime,running=!a.paused;source=btn.dataset.src;
 for(let b of $('sources').children)b.classList.toggle('on',b===btn);
 a.src=src(source);a.currentTime=pos;speed();if(running)play()
};
function setLoop(v){looping=v;on('loop',v);$('range').textContent=fmt(A)+' – '+fmt(B)}
function repeat(x,y){A=x;B=Math.min(dur,Math.max(x+.15,y));setLoop(true);seek(A)}
click('setA',()=>{A=Math.min(a.currentTime,dur-.2);if(B<=A+.15)B=Math.min(dur,A+5);setLoop(looping)});
click('setB',()=>{if(a.currentTime>A+.15)repeat(A,a.currentTime);else say('Choose an end after A.')});
click('loop',()=>{if(looping)setLoop(false);else repeat(A,B)});setLoop(false);
for(const [u,title] of sections){const t=Math.max(0,sec(u)-.16);$('jump').add(new Option(fmt(t)+' · '+title,t))}
$('jump').onchange=()=>seek(+$('jump').value);
document.onkeydown=e=>{if(/INPUT|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;if(e.code=='Space'){e.preventDefault();toggle()}if(e.code=='KeyA')$('setA').click();if(e.code=='KeyB')$('setB').click()};
names.forEach((n,i)=>$('root').add(new Option(n,i)));$('root').value=2;
function tune(){if(!dc)return;osc.frequency.setTargetAtTime(440*2**((48+Number($('root').value)-69)/12),dc.currentTime,.02);gain.gain.setTargetAtTime($('drone').classList.contains('on')?Number($('level').value)*.002:0,dc.currentTime,.025)}
$('root').onchange=()=>{$('drone').textContent='Drone · '+names[$('root').value];tune()};$('level').oninput=tune;
click('drone',()=>{if(!dc){dc=new AudioContext();osc=dc.createOscillator();gain=dc.createGain();gain.gain.value=0;osc.connect(gain).connect(dc.destination);osc.start()}dc.resume();$('drone').classList.toggle('on');tune()});
let rows=[],els=[],last=-1,active=-1,grades={},samples={},trace=[],barCount;
function render(){
 barCount=innerWidth<740?2:4;sheet.replaceChildren();rows=[];els=notes.map(()=>[]);
 for(let base=0;base<92;base+=barCount){
  const row=document.createElement('div');row.className='system';
  row.innerHTML='<div class=num>'+(base+1)+'<button aria-label="Loop measure '+(base+1)+' onward">↻</button>'+fmt(sec(base*12))+'</div><div class=music></div>';
  sheet.append(row);rows.push(row);row.querySelector('button').onclick=()=>repeat(sec(base*12),sec((base+barCount)*12));
  let abc='X:1\nM:6/8\nL:1/16\nK:D\n',ids=[],acc={},under=[];
  for(let k=base*12;k<(base+barCount)*12;){
   let i=notes.findIndex(n=>n[0]<=k&&n[1]>k);
   const end=i<0?(notes.find(n=>n[0]>k)?.[0]??1104):notes[i][1];
   let len=Math.min(end-k,12-k%12);
   if(len!==12)len=Math.min(len,6-k%6);
   len=[12,6,4,3,2,1].find(l=>l<=len);
   if(i<0)abc+='z'+len;else{
    const m=midi(i),letter=['=C','^C','D','^D','E','=F','^F','G','^G','A','^A','B'][m%12];
    const key=letter.slice(-1)+(m<60?',':m>=72?"'":''),alt=letter[0]==='^';
    const prev=acc[key]??'CF'.includes(key[0]);acc[key]=alt;
    abc+=(prev===alt?'':alt?'^':'=')+key+len;
    if(end>k+len&&(k+len)% (barCount*12))abc+='-';
    ids.push(i);under.push(notes[i][0]===k&&lyric(i)?lyric(i):'*')
   }
   k+=len;if(k%12==0){abc+='|';acc={}}else if(k%6==0)abc+=' ';
  }
  const box=row.lastElementChild;
  if(ids.length)abc+='\nw: '+under.join(' ');
  ABCJS.renderAbc(box,abc,{format:{vocalfont:'Helvetica 13'},staffwidth:barCount===2?510:900,add_classes:true,responsive:'resize',stretchlast:true,paddingtop:10,paddingbottom:10,paddingleft:6,paddingright:10});
  const syllables=ids.filter((_,j)=>under[j]!=='*');
  Array.from(box.querySelectorAll('.abcjs-lyric')).filter(e=>e.textContent.trim()).forEach((e,j)=>{if(syllables[j]!==undefined)e.dataset.note=syllables[j];if(syllables[j]!==undefined)e.onclick=event=>{event.stopPropagation();choose(syllables[j])}});
  const groups=box.querySelectorAll('.abcjs-note');
  if(groups.length!==ids.length)throw Error('Score mapping '+base+' '+groups.length+'/'+ids.length);
  groups.forEach((el,j)=>{const i=ids[j];els[i].push(el);el.onclick=()=>choose(i);el.style.pointerEvents='bounding-box';el.classList.toggle('chosen',i===selected);if(grades[i])el.classList.add(grades[i])});
 }
 last=-1;active=-1
}
function follow(v){following=v;on('follow',v);if(v)last=-1}
click('follow',()=>follow(!following));for(let e of ['wheel','touchmove'])sheet.addEventListener(e,()=>follow(false),{passive:true});
function mark(v){marking=v;first=-1;on('mark',v);$('mark').textContent=v?'Pick start':'Select loop'}
click('mark',()=>mark(!marking));
function choose(i){
 if(marking){
  if(first<0){first=i;$('mark').textContent='Pick end';return}
  repeat(Math.max(0,notes[Math.min(first,i)][3]-.05),notes[Math.max(first,i)][4]+.045);mark(false);return
 }
 els[selected]?.forEach(e=>e.classList.remove('chosen'));selected=i;els[i].forEach(e=>e.classList.add('chosen'));
 $('editor').hidden=false;$('syll').value=lyric(i);$('label').textContent=name(midi(i));seek(notes[i][3])
}
function edit(d){if(selected<0)return;edits[selected]=d?Math.min(83,Math.max(48,midi(selected)+d)):notes[selected][2];try{localStorage.phraseDec31LS=JSON.stringify(edits)}catch{}
 delete samples[selected];delete grades[selected];let scroll=sheet.scrollTop;render();sheet.scrollTop=scroll;$('label').textContent=name(midi(selected))}
click('down',()=>edit(-1));click('up',()=>edit(1));function wordChange(reset){
 if(selected<0)return;
 const w=$('syll').value.trim();
 if(!reset&&!/^[a-zA-Z’'…?]*-?$/.test(w)){say('Enter one syllable. A final hyphen joins it to the next.');return}
 if(reset)delete words[selected];else words[selected]=w;
 try{localStorage.wordsDec31LS=JSON.stringify(words)}catch{}
 visible=-1;say('');$('syll').value=lyric(selected);if(reset)edit(0);else render()
}
click('saveWord',()=>wordChange(false));click('undo',()=>wordChange(true));
click('closeEdit',()=>{$('editor').hidden=true;els[selected]?.forEach(e=>e.classList.remove('chosen'));selected=-1});
$('syll').onkeydown=e=>{if(e.key==='Enter')wordChange(false)};
window.onresize=()=>{if(barCount!==(innerWidth<740?2:4))render()};
function listen(){
 token++;singing=false;stream?.getTracks().forEach(t=>t.stop());stream=null;mc?.close();mc=null;an=null;on('sing',false);on('listen',true);$('meter').hidden=true;$('sing').textContent='Sing along'
}
click('listen',()=>{listen();say('')});click('sing',async()=>{
 if(singing)return;
 listen();say('');let id=token;$('sing').textContent='Allow mic…';
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Use localhost or a private HTTPS connection for microphone access.');
  const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,autoGainControl:true,noiseSuppression:true}});
  if(id!==token){s.getTracks().forEach(t=>t.stop());return}
  stream=s;mc=new AudioContext();an=mc.createAnalyser();an.fftSize=2048;mc.createMediaStreamSource(s).connect(an);
  const silent=mc.createGain();silent.gain.value=0;an.connect(silent).connect(mc.destination);
  await mc.resume();if(id!==token)return;singing=true;on('sing',true);on('listen',false);$('sing').textContent='Sing along';$('meter').hidden=false;
  s.getAudioTracks()[0].onended=()=>{if(id===token){listen();say('Mic disconnected. Select Sing along to retry.')}};
 }catch(e){if(id===token){listen();say('Mic unavailable · '+e.message+' Listen mode still works.')}}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){a.pause();listen();on('drone',false);tune();dc?.suspend()}});
function reset(){grades={};samples={};trace=[];els.flat().forEach(e=>e.classList.remove('hit','miss'))}
click('clear',reset);$('oct').onchange=$('tol').onchange=reset;
const buf=new Float32Array(2048);
function hear(t){
 an.getFloatTimeDomainData(buf);let rms=0;for(let v of buf)rms+=v*v;
 const f=rms/buf.length>.004**2?yin(buf,mc.sampleRate):-1;
 const i=target(t);$('aim').textContent=i<0?'Rest':'Target '+name(midi(i));
 if(f<0){$('coach').textContent='Listening…';return}
 let m=69+12*Math.log2(f/440),real=name(Math.round(m));
 if(i>=0){
  if($('oct').checked)m+=12*Math.round((midi(i)-m)/12);
  const c=Math.round(100*(m-midi(i))), ok=Math.abs(c)<=+$('tol').value;
  $('coach').textContent=real+' · '+(ok?'On pitch':c<0?'↑ Flat':'↓ Sharp')+'  '+(c>0?'+':'')+c+'¢';
  const list=samples[i]??=[];list.push(c);
  if(list.length>=2){
   const sorted=[...list].sort((a,b)=>a-b),j=sorted.length>>1,med=(sorted[j]+sorted[(sorted.length-1)>>1])/2;
   grades[i]=Math.abs(med)<=+$('tol').value?'hit':'miss';
   els[i].forEach(e=>{e.classList.remove('hit','miss');e.classList.add(grades[i])})
  }
 }else $('coach').textContent=real;
 trace.push([t,m]);if(trace.length>4000)trace.shift()
}
function canvas(id){
 const el=$(id),w=el.clientWidth||600,h=el.clientHeight||120,d=Math.min(devicePixelRatio||1,2);
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
 const c=el.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return [c,w,h]
}
function wave(t){
 const [c,w,h]=canvas('wave'),x=v=>v*w/dur;
 c.fillStyle=looping?'#ddfa8530':'#ffffff09';c.fillRect(x(A),0,x(B-A),h);
 peaks.forEach((v,i)=>{let p=i*w/peaks.length,y=Math.max(1,v*h/156);c.fillStyle=p<x(t)?'#ddfa85':'#787b8c';c.fillRect(p,h/2-y,Math.max(.8,w/peaks.length*.72),2*y)});
 for(let v of [A,B,t]){c.fillStyle=v===t?'white':'#ddfa85';c.fillRect(x(v),0,2,h)}
}
function plot(t){
 const [c,w,h]=canvas('plot'),span=w<600?4:7,start=t-span*.43,x=v=>(v-start)*w/span,y=m=>(75-m)*h/22;
 c.fillStyle='#20232b';c.fillRect(0,0,w,h);
 for(let m of [57,60,62,64,66,69,72]){c.fillStyle='#343843';c.fillRect(0,y(m),w,1);c.fillStyle='#a8adbb';c.fillText(name(m),2,y(m)-1)}
 notes.forEach((n,i)=>{if(n[4]<start||n[3]>start+span)return;
 c.fillStyle=grades[i]==='hit'?'#50db98':grades[i]==='miss'?'#fa717f':'#f0e7be';
 c.fillRect(x(n[3]),y(midi(i))-2.5,Math.max(2,x(n[4])-x(n[3])-1),5)});
 c.strokeStyle='#52baff';c.lineWidth=2.6;c.beginPath();let prev=-10;
 for(let [time,m] of trace){if(time<start||time>start+span)continue;
 c[time-prev<.13&&time>prev?'lineTo':'moveTo'](x(time),Math.max(2,Math.min(h-2,y(m))));prev=time}
 c.stroke();c.fillStyle='#ffffff99';c.fillRect(x(t),0,1,h)
}
$('wave').onpointerdown=e=>{const r=$('wave').getBoundingClientRect();seek((e.clientX-r.left)*dur/r.width)};
$('plot').onpointerdown=e=>{const r=$('plot').getBoundingClientRect();seek(Math.max(0,a.currentTime+((e.clientX-r.left)/r.width-.43)*(r.width<600?4:7)))};
let tick=-100,old=0;
a.onended=()=>{if(looping){seek(A);play()}};
function frame(now){
 requestAnimationFrame(frame);let t=a.currentTime;
 if(looping&&!a.paused&&t>=B){a.currentTime=t=A;last=-1;samples={};trace=[]}
 if(t<old-.09||t-old>.35){trace=[];samples={}}old=t;
 const i=target(t),row=Math.min(rows.length-1,Math.floor((t-off)/grid/(barCount*12)));
 showLyric(i,t);if(active!==i){els[active]?.forEach(e=>e.classList.remove('now'));els[i]?.forEach(e=>e.classList.add('now'));active=i}
 if(row!==last){rows[last]?.classList.remove('here');rows.forEach((e,j)=>e.classList.toggle('here',j===row));last=row;
 if(following){const el=rows[row];sheet.scrollTop=el.getBoundingClientRect().top-sheet.getBoundingClientRect().top+sheet.scrollTop-12}}
 if(now-tick<32)return;tick=now;
 if(document.activeElement!==$('jump'))$('jump').selectedIndex=Array.from($('jump').options).filter(o=>+o.value<=t).length-1;
 $('time').textContent=fmt(t)+' / 2:56';wave(t);
 if(singing){if(!a.paused&&!a.seeking)hear(Math.max(0,t-$('delay').value*a.playbackRate/1000));plot(t)}
}
click('refresh',async()=>{try{await navigator.serviceWorker?.getRegistration().then(r=>r?.update())}catch{}location.reload()});
render();frame(0);
if(location.protocol!='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>say('Offline cache unavailable.'));

click('backup',()=>{
 const data={edits:{},words:{}};
 notes.forEach((n,i)=>{data.edits[i]=midi(i);data.words[i]=lyric(i)});
 const link=document.createElement('a');
 link.download='edits.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
});
