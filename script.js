// ---------- Snow (copos con forma de cristal) ----------
(function(){
  var c=document.getElementById('snow'),x=c.getContext('2d'),W,H,fl=[];
  function size(){W=c.width=innerWidth;H=c.height=innerHeight}
  size();addEventListener('resize',size);
  var n=Math.min(70,Math.floor(innerWidth/8));
  function mk(r){return{x:Math.random()*W,y:r?Math.random()*H:-20,r:Math.random()*8+4,v:Math.random()*1+.6,p:Math.random()*6.28,s:Math.random()*.02+.006,a:Math.random()*.4+.6,rot:Math.random()*6.28,rs:(Math.random()-.5)*.03}}
  for(var i=0;i<n;i++)fl.push(mk(true));
  function flake(f){
    x.save();x.translate(f.x,f.y);x.rotate(f.rot);
    x.globalAlpha=f.a;x.strokeStyle='#fff';x.lineCap='round';x.lineWidth=Math.max(1.6,f.r/3.2);
    x.shadowColor='rgba(190,40,90,.45)';x.shadowBlur=4;
    for(var k=0;k<6;k++){
      x.rotate(Math.PI/3);x.beginPath();
      x.moveTo(0,0);x.lineTo(0,-f.r);
      x.moveTo(0,-f.r*.5);x.lineTo(f.r*.3,-f.r*.78);
      x.moveTo(0,-f.r*.5);x.lineTo(-f.r*.3,-f.r*.78);
      x.stroke();
    }
    x.restore();
  }
  function tick(){
    x.clearRect(0,0,W,H);
    for(var i=0;i<fl.length;i++){
      var f=fl[i];f.y+=f.v;f.p+=f.s;f.x+=Math.sin(f.p)*.7;f.rot+=f.rs;
      if(f.y>H+20){fl[i]=mk(false);continue}
      flake(f);
    }
    requestAnimationFrame(tick);
  }
  tick();
})();

// ---------- Music (music-box style "We Wish You a Merry Christmas", public domain) ----------
var Music=(function(){
  var ctx,master,on=false,timer,B=0.42;
  var N={D4:62,'F#4':66,E4:64,G4:67,A4:69,B4:71,C5:72};
  var mel=[['D4',1],['G4',1],['G4',.5],['A4',.5],['G4',.5],['F#4',.5],['E4',1],['E4',1],['E4',1],['A4',1],['A4',.5],['B4',.5],['A4',.5],['G4',.5],['F#4',1],['D4',1],['D4',1],['B4',1],['B4',.5],['C5',.5],['B4',.5],['A4',.5],['G4',1],['E4',1],['D4',.5],['D4',.5],['E4',1],['A4',1],['F#4',1],['G4',3]];
  var bass=[[1,43],[4,48],[7,50],[10,50],[13,48],[16,43],[19,50],[22,43]];
  function f(m){return 440*Math.pow(2,(m-69)/12)}
  function bell(m,t,d,g){
    [[1,g],[2,g*.35],[3,g*.12]].forEach(function(p){
      var o=ctx.createOscillator(),e=ctx.createGain();
      o.type='sine';o.frequency.value=f(m)*p[0];
      e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(p[1],t+.01);e.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(e);e.connect(master);o.start(t);o.stop(t+d+.05);
    });
  }
  function pad(m,t,d){
    var o=ctx.createOscillator(),e=ctx.createGain();
    o.type='triangle';o.frequency.value=f(m);
    e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.13,t+.05);e.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(e);e.connect(master);o.start(t);o.stop(t+d+.05);
  }
  function loop(){
    if(!on)return;
    var t=ctx.currentTime+.1,b=0,total=0;
    mel.forEach(function(n){bell(N[n[0]],t+b*B,Math.max(n[1]*B*2.2,.9),.28);b+=n[1]});
    total=b;
    bass.forEach(function(p){pad(p[1],t+(p[0]-.0)*B,B*2.6)});
    // sparkles
    for(var i=0;i<6;i++)bell(84+Math.floor(Math.random()*8),t+Math.random()*total*B,1.2,.05);
    timer=setTimeout(loop,(total+2)*B*1000);
  }
  return{
    start:function(){
      if(!ctx){var A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();master=ctx.createGain();master.gain.value=.9;master.connect(ctx.destination)}
      if(ctx.state==='suspended')ctx.resume();
      if(!on){on=true;loop()}
    },
    stop:function(){on=false;clearTimeout(timer);if(master){master.gain.cancelScheduledValues(0)}if(ctx)ctx.suspend()},
    isOn:function(){return on}
  };
})();

// ---------- Sequence ----------
var mail=document.getElementById('mail'),s1=document.getElementById('s1'),s2=document.getElementById('s2'),s3=document.getElementById('s3'),env=document.getElementById('env'),mute=document.getElementById('mute');
// ---------- Canción real (music/cancion.mp3). Si no existe, suena la melodía generada ----------
var song=new Audio('music/cancion.mp3');song.loop=true;song.volume=.8;
var Player=(function(){
  var playing=false;
  return{
    start:function(){
      playing=true;
      var p=song.play();
      if(p&&p.catch)p.catch(function(){if(playing)Music.start()});
    },
    stop:function(){playing=false;song.pause();Music.stop()},
    isOn:function(){return playing}
  };
})();
// Tiempos de la animación (milisegundos): sube los números para que dure más
var T1=3200;        // cuánto se ve el buzón abriéndose antes de pasar al sobre
var T2=T1+1000;     // cuándo se abre el sobre
var T3=T2+3200;     // cuándo aparece la invitación final
var started=false,musicOn=false;
function go(){
  if(started)return;started=true;
  if(!musicOn){musicOn=true;try{Player.start()}catch(e){}mute.style.display='block';mute.textContent='🔊'}
  mail.classList.add('open');
  setTimeout(function(){s1.classList.add('hidden');s2.classList.remove('hidden')},T1);
  setTimeout(function(){env.classList.add('open')},T2);
  setTimeout(function(){s2.classList.add('hidden');s3.classList.remove('hidden');s3.classList.add('show')},T3);
}
mail.addEventListener('click',go);
mail.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
mute.addEventListener('click',function(){
  if(Player.isOn()){Player.stop();mute.textContent='🔇'}else{Player.start();mute.textContent='🔊'}
});

document.getElementById('again').addEventListener('click',function(){
  s3.classList.remove('show');s3.classList.add('hidden');
  env.classList.remove('open');mail.classList.remove('open');
  s1.classList.remove('hidden');
  started=false;
});

// ---------- Ajuste del sobre al tamaño de pantalla ----------
function fit(){
  var es=Math.min(1.18,(innerWidth-70)/340,(innerHeight-60)/420);
  document.documentElement.style.setProperty('--es',Math.max(.5,es).toFixed(3));
}
fit();addEventListener('resize',fit);
