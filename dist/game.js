const $=id=>document.getElementById(id),sky=$('sky'),pen=sky.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let sparks=[],stars=[],frame=0;
function resize(){sky.width=innerWidth;sky.height=innerHeight;stars=Array.from({length:145},()=>[Math.random()*innerWidth,Math.random()*innerHeight,Math.random()*1.6]);draw()}
function burst(x,y,r,color){for(let i=0;i<42;i++){let a=i*Math.PI/21;sparks.push({x,y,r:r*(i%2?.7:1),a,color,t:performance.now()})}draw()}
function draw(){
cancelAnimationFrame(frame);pen.clearRect(0,0,sky.width,sky.height);pen.fillStyle='#ffe9bd88';stars.forEach(([x,y,r])=>pen.fillRect(x,y,r,r));
let now=performance.now();sparks=sparks.filter(p=>now-p.t<1600);
for(let p of sparks){let u=(now-p.t)/1600,f=reduced?.88:1-(1-u)**3;pen.globalAlpha=1-u;pen.strokeStyle=p.color;pen.lineWidth=2;pen.beginPath();for(let k of [.77,1])pen.lineTo(p.x+Math.cos(p.a)*p.r*f*k,p.y+Math.sin(p.a)*p.r*f*k+u*u*24);pen.stroke()}pen.globalAlpha=1;if(sparks.length)frame=requestAnimationFrame(draw)}
function fire(n){burst(innerWidth*(n%2?.16:.84),innerHeight*(.18+.075*n),Math.min(innerWidth*.25,168),['#ffd484','#ff967d','#a6e8ed','#ffe8a7'][n])}
resize();addEventListener('resize',resize);fire(1);fire(2);
if(!reduced)setInterval(()=>{if(state==='ready'||state==='playing')fire(Math.floor(Math.random()*4))},2400);
let state='ready',total=10,done=0,files=[],last=-1,ctx,source,token=0,timer,wake,base,quiet=false;
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
function render(){
let busy=['loading','counting','playing'].includes(state),won=state==='won',end=done===total;
$('app').className=state;
$('round').textContent=end?'全部禮物已送出':'第 '+(done+(won?0:1))+' / '+total+' 份禮物';
$('progress').replaceChildren(...Array.from({length:total},(_,i)=>{let d=document.createElement('i');d.className='dot '+(i<done?'done':i===done?'active':'');return d}));
$('count').textContent=total;
for(let id of ['sound','minus','plus','primary','custom','help','reset'])$(id).disabled=busy;
$('minus').disabled||=total<=Math.max(done,1);$('plus').disabled||=total>=30;
$('cancel').hidden=!busy;$('replay').hidden=!won;
let v=({ready:['COUNTDOWN 2026','交換禮物','倒數完就開始傳，音樂一停，<br>手上嗰份就係你嘅！','♫　開始倒數'],loading:['COUNTDOWN 2026','準備音樂中','載入完成就會倒數','準備中…'],counting:['COUNTDOWN 2026','準備傳禮物！','等音樂響先開始','倒數中…'],playing:['音楽の時間','繼續傳！','音樂未停，繼續傳落去。','♫　傳禮物中'],won:['おめでとう！','停！禮物係你嘅！',end?'最後一份都送出喇，新年快樂！':'恭喜拎住禮物嗰位！',end?'再玩一次':'下一份 · 開始倒數']})[state];
['status','headline','subtitle','primary'].forEach((id,i)=>$(id).innerHTML=v[i]);
$('hint').textContent=busy?'':(quiet?'靜音模式 · 留意畫面停低嘅提示':files.length?'歌單有 '+files.length+' 首 · 隨機選曲及起播位置':'內置音樂 · 隨機起播及停歌');
$('custom').textContent=files.length?'歌單（'+files.length+'）':'揀歌單';
}
function stop(){token++;clearTimeout(timer);if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=null}wake?.release().catch(()=>{});wake=null}
function cancel(){stop();state='ready';render()}
async function start(){
if(done===total){done=0;cancel();return}
const t=++token;state='loading';render();
try{
ctx??=new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();
if(t!==token)return;
let i=Math.floor(random()*files.length);if(files.length>1&&i===last)i=(i+1+Math.floor(random()*(files.length-1)))%files.length;
let b;if(files.length)b=await ctx.decodeAudioData(await files[i].arrayBuffer());else b=base??=await ctx.decodeAudioData(await (await fetch('party.mp3')).arrayBuffer());
if(t!==token)return;
if(ctx.state!=='running'||!b.duration)throw Error();
navigator.wakeLock?.request('screen').then(w=>{if(t===token)wake=w;else w.release()}).catch(()=>{});
const length=10+random()*20,offset=random()*(b.duration>length?b.duration-length:b.duration);
source=ctx.createBufferSource();source.buffer=b;source.loop=true;
let gain=ctx.createGain();gain.gain.value=quiet?0:1;source.connect(gain);gain.connect(ctx.destination);
source.onended=()=>{if(t!==token)return;stop();done++;state='won';render();[0,1,2,3].forEach(fire);navigator.vibrate?.(120)};
let begin=ctx.currentTime+3;source.start(begin,offset);source.stop(begin+length);
let prev=4;
function tick(){if(t!==token)return;let n=Math.ceil(begin-ctx.currentTime);
if(n<=0){state='playing';last=i;render();fire(0);fire(1);return}
if(n!==prev){state='counting';render();$('number').innerHTML='<span>'+n+'</span>';fire(n);prev=n}
timer=setTimeout(tick,25)}tick()
}catch{if(t!==token)return;cancel();$('hint').textContent='播唔到呢首歌，請重新揀歌或用返內置音樂。'}}
$('primary').onclick=start;$('cancel').onclick=cancel;$('replay').onclick=()=>{done--;cancel()};
$('reset').onclick=()=>{if(!done||confirm('重新開始所有回合？')){done=0;cancel()}};
$('minus').onclick=()=>{total--;render()};$('plus').onclick=()=>{total++;render()};
$('sound').onclick=()=>{quiet=!quiet;$('sound').textContent=quiet?'♪ 靜音':'♪ 音樂開啟';render()};
$('help').onclick=()=>$('rules').showModal();$('close').onclick=()=>$('rules').close();
$('custom').onclick=()=>{$('list').textContent=files.map(f=>f.name).join(' · ')||'內置音樂';$('tracks').showModal()};
$('back').onclick=()=>$('tracks').close();$('choose').onclick=()=>$('file').click();
function select(fs){files=fs;last=-1;$('file').value='';$('tracks').close();render()}
$('file').onchange=()=>{if($('file').files.length)select(Array.from($('file').files))};$('original').onclick=()=>select([]);
render();
