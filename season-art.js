// 1.7.20 — deterministic atmosphere; art only, no timers or gameplay writes.
const SeasonalArt=(()=>{
 const themes=[
 {sky:['#c7e3e2','#f1ead8'],grass:['#e6efc5','#9fbf82'],tree:['#689264','#94b47d','#c2ce96','#edb8c9'],detail:'#edc5cf99',water:['#c5e8de','#80bbbf'],path:'#e7d9b1',petal:'#f4c6d7'},
 {sky:['#b5dce1','#e9edc5'],grass:['#d9e9a9','#8db773'],tree:['#497c52','#6e9b61','#91bc76','#c1d894'],detail:'#d9e7a580',water:['#bae5df','#68b6bb'],path:'#e7d7ab',petal:'#f9e2a1'},
 {sky:['#c7dcdf','#f3dfb5'],grass:['#eedeb0','#c4a872'],tree:['#9a7047','#c18c50','#dfa95d','#f5d58d'],detail:'#d5a367aa',water:['#d3e0d6','#86b9bd'],path:'#e6cfa5',petal:'#d88e4e'},
 {sky:['#c4dbe3','#edf3ed'],grass:['#f0f5ef','#c2d7d4'],tree:['#668981','#87a7a0','#b4cbc1','#edf4ed'],detail:'#ffffffcc',water:['#d7edf0','#9abec9'],path:'#e4e3d4',petal:'#fffdf4'}];
 const lights={dawn:['#f5be9d',.15,'#819cae',.12,'Bình minh'],day:['#fff6c7',.045,'#b4c9a1',.02,'Ban ngày'],dusk:['#eeb17b',.20,'#786e9e',.14,'Hoàng hôn'],night:['#223e66',.30,'#4c6e91',.16,'Ban đêm']};
 const phase=h=>h<5||h>=19?'night':h<7?'dawn':h<17?'day':'dusk';
 const precipitation=w=>w.weather===2?(w.season===3?'snow':'rain'):w.weather===1?'cloud':'clear';
 function ground(r,season){const p=themes[season],c=r.ctx;c.save();
 // Peripheral grass texture only: no detail over interactive planting beds.
 for(let i=0;i<90;i++){const side=i%2,x=side?830+(i*37)%150:20+(i*37)%120,y=160+(i*53)%430;if((x<240&&y>340&&y<480)||(x>740&&y>365&&y<550))continue;
  if(season===3){r.ellipse(x,y,5+i%6,2+i%3,'#ffffffa0');r.ellipse(x+4,y-1,3,1,'#eaf4f6');}
  else if(season===2){r.poly([[x-4,y],[x+1,y-3],[x+5,y],[x,y+3]],i%2?'#d99b55':'#bc8050');r.line([[x-3,y+1],[x+3,y-1]],'#93674480',.7);}
  else {r.line([[x-3,y],[x,y-4],[x+2,y]],season===0?'#8bae74':'#719a65',1);if(i%3===0)r.ellipse(x,y-4,2,1.5,p.petal);}}
 c.restore();}
 function roof(r){if(r.groundSeason!==3)return;r.poly([[-68,-50],[-31,-100],[36,-70],[32,-64],[-31,-93],[-61,-44]],'#f2f8f5','#d1e4e5');r.poly([[-31,-100],[38,-101],[71,-49],[65,-50],[35,-94],[-23,-94]],'#e0eeee');}
 function light(r,w){const c=r.ctx,p=phase(w.hour),l=lights[p],weather=precipitation(w);c.save();const scale=r.raster||1,height=r.frameHeight||460;c.setTransform(scale,0,0,scale,0,0);const g=c.createLinearGradient(0,0,760,height);g.addColorStop(0,rgba(l[0],l[1]));g.addColorStop(1,rgba(l[2],l[3]));c.fillStyle=g;c.fillRect(0,0,760,height);
 if(weather!=='clear'){const mist=c.createLinearGradient(0,0,0,height);mist.addColorStop(0,weather==='snow'?'#dbeaf342':'#94b0c33b');mist.addColorStop(.65,'#c7dae00c');mist.addColorStop(1,'#a9bec122');c.fillStyle=mist;c.fillRect(0,0,760,height);}
 if(weather==='rain'){c.strokeStyle='#e5f4ffb0';c.lineWidth=1.25;c.beginPath();for(let i=0;i<54;i++){const x=(i*137+41)%760,y=(i*79+23)%height;c.moveTo(x,y);c.lineTo(x-4,y+9+i%5);}c.stroke();}
 if(weather==='snow'){for(let i=0;i<46;i++){const x=(i*127+31)%760,y=(i*73+17)%height;r.ellipse(x,y,1.2+i%3*.4,1.2+i%3*.4,i%3?'#ffffffbb':'#f4fcff');}}
 c.restore();}
 function rgba(hex,a){return `rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${a})`;}
 function ui(node,w){const p=phase(w.hour),prec=precipitation(w);node.dataset.light=p;node.dataset.precip=prec;node.dataset.season=String(w.season);}
 return {themes,phase,precipitation,ground,roof,light,ui,lights};
})();
