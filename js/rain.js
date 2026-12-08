"use strict";
(()=>{
 const c=document.createElement('canvas');c.className='rain-overlay';c.setAttribute('aria-hidden','true');document.body.append(c);
 const ctx=c.getContext('2d');if(!ctx){c.remove();return;}
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let w=0,h=0,d=[],raf=0,last=0;
 function drop(top){return{x:Math.random()*w,y:top?-40:Math.random()*h,v:90+Math.random()*120,l:12+Math.random()*23,a:.20+Math.random()*.23,dx:-8-Math.random()*12}}
 function resize(){let pr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;c.width=Math.ceil(w*pr);c.height=Math.ceil(h*pr);ctx.setTransform(pr,0,0,pr,0,0);d=Array.from({length:Math.min(95,Math.max(32,Math.floor(w/10)))},()=>drop(false));render()}
 function render(){ctx.clearRect(0,0,w,h);ctx.lineWidth=1.1;for(const q of d){ctx.beginPath();ctx.strokeStyle='rgba(220,188,255,'+q.a+')';ctx.moveTo(q.x,q.y);ctx.lineTo(q.x+q.dx*.1,q.y+q.l);ctx.stroke()}}
 function draw(now){raf=0;if(document.hidden||reduced.matches)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;for(let i=0;i<d.length;i++){const q=d[i];q.y+=q.v*dt;q.x+=q.dx*dt;if(q.y>h+35||q.x< -30)d[i]=drop(true)}render();raf=requestAnimationFrame(draw)}
 function run(){if(!raf&&!document.hidden&&!reduced.matches){last=0;raf=requestAnimationFrame(draw)}}
 resize();run();window.addEventListener('resize',()=>{resize();run()},{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else run()});reduced.addEventListener?.('change',()=>{if(reduced.matches){cancelAnimationFrame(raf);raf=0;render()}else run()});
})();
