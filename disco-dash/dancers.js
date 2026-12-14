const stage=document.querySelector('canvas'),ctx=stage.getContext('2d');
ctx.scale(2,2);
const portraits=document.getElementById('heads');
const moves=[-99,-99,-99],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function dance(time,period){
 const c=ctx,ink='#180e29';
 c.clearRect(0,0,900,270);
 const ellipse=(x,y,w,h,fill,edge=0)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=ink;c.lineWidth=edge;c.stroke()}};
 const line=(pts,color,width)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.stroke()};
 const poly=(pts,col)=>{line([...pts,pts[0]],ink,5);c.fillStyle=col;c.fill()};
 for(let i=0;i<3;i++){
 const a=time/period*Math.PI+i*.38,wave=Math.sin(a),bounce=reduced?0:Math.abs(Math.cos(a)),h=Math.max(0,1-(time-moves[i])/.45),kick=Math.sin(Math.PI*h),side=i===0?-1:1;
 const skin=['#ecb48d','#ac5727','#ffcea5'][i],suit=['#906041','#ff4087','#e93849'][i],pants=i===2?'#312645':suit,shoe=i===1?'#fff4da':ink;
 c.save();c.translate(150+i*300,0);
 c.shadowColor=colors[i];c.shadowBlur=14+20*h;ellipse(0,239,95,9,colors[i]);c.shadowBlur=0;ellipse(0,237,89,6,ink);
 const x=wave*(reduced?2:13),y=165+7*bounce-6*kick;
 for(let j of [-1,1]){
 let k=j===side?kick:0,fx=j*(43+36*k),fy=228-42*k,leg=[[x+13*j,y],[j*31+wave*14,y+29-20*k],[fx,fy-5]];
 line(leg,ink,29);line(leg,pants,22);line([[fx,fy],[fx+15*j,fy]],ink,18);line([[fx,fy-1],[fx+15*j,fy-1]],shoe,11);
 line(leg.map(([a,b])=>[a-5,b]),['#c08b65','#ff8fbc','#604975'][i],3);
 const cuff= i===1?20:15;
 poly([[fx-cuff,fy-5],[fx-10,fy-20],[fx+10,fy-20],[fx+cuff,fy-5]],pants);
 line([[fx+4*j,fy-3],[fx+13*j,fy-3]],i===1?'#ffd589':'#75607d',3);
 let up=j===side?kick:0,hand=[x+j*(48+24*up),y-15-81*up+14*wave*j],arm=[[x+j*20,y-35],[x+j*47,y-27-28*up-12*wave*j],hand];
 line(arm,ink,22);line(arm,suit,15);line(arm.map(([a,b])=>[a-3,b-4]),['#c08b65','#ff8fbc','#ff796a'][i],3);
 ellipse(...hand,10,10,skin,3);ellipse(hand[0]-j*6,hand[1]-4,5,5,skin);
 if(up>.25)line([hand,[hand[0]+j*10*up,hand[1]-20*up]],skin,7);
 if(i===1)ellipse(hand[0]-j*6,hand[1]+7,6,4,'#ffdc48',1)
 }
 c.translate(x,y);c.rotate(.09*wave);
 poly([[-27,-43],[26,-43],[24,4],[-24,4]],suit);
 poly([[-15,-43],[15,-43],[0,-8]],i===1?'#ffb62b':'#fff4d3');
 if(i===0)line([[0,-37],[0,-16]],'#932036',7);
 if(i===2)for(let j=0;j<3;j++)for(let k=0;k<4;k++){c.fillStyle=(j+k)%2?ink:'#fff4dc';c.fillRect(-12+k*6,-40+j*10,6,10)}
 line([[-21,-1],[21,-1]],ink,6);line([[-5,-1],[5,-1]],'#ffce4e',7);
 for(let j of [-1,1]){
  poly([[j*16,-43],[j*27,-34],[j*17,-29],[j*21,-24],[j*5,-6]],['#b4835b','#ff81be','#ff665e'][i]);
  line([[j*24,-12],[j*15,-10]],ink,2)
 }
 if(i===1){line([[-14,-34],[-8,-21],[0,-15],[8,-21],[14,-34]],'#ffde57',3);ellipse(0,-14,5,5,'#ffc52a',1)}
 if(!i)poly([[-5,-32],[0,-38],[5,-32],[0,-11]],'#ab213c');
 c.translate(0,-73);c.rotate(.13*wave-.19*kick*side);
 const [sx,sy,w,ht,dw]=[[52,103,624,517,119],[678,0,730,646,137],[1409,125,750,472,149]][i];
 const dh=dw*ht/w;
 c.drawImage(portraits,sx,sy,w,ht,-dw/2,39-dh,dw,dh);
 c.restore()
 }
}
