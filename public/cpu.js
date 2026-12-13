'use strict';
// Rasterizador de reserva para navegadores sem WebGL. Mantém a mesma malha e a perspectiva.
function Soft3D(canvas,transparent=false){
 const ctx=canvas.getContext('2d',{alpha:transparent});
 if(!ctx)throw Error('O navegador não permite desenhar a cena.');
 const {floor,ceil,abs,min,max,hypot,sin,cos,sqrt}=Math;
 let frame,depth,pixels,width,height,cached=null;
 const upload=a=>({data:new Float32Array(a)});
 const pack=(r,g,b)=>(255<<24)|(min(255,max(0,b*255))<<16)|(min(255,max(0,g*255))<<8)|min(255,max(0,r*255));
 function render(e,buffers,actors,hand){
  width=canvas.width;height=canvas.height;
  if(!frame||frame.width!==width||frame.height!==height){
   cached=null;frame=ctx.createImageData(width,height);
   depth=new Float32Array(width*height);pixels=new Uint32Array(frame.data.buffer);
  }
  depth.fill(0);
  const {eye,look,right,up,focal,sun,horizon,light,day,dusk,time,fires,rain}=e;
  const hw=width*.5,hh=height*.5,fx=focal[0]*hw,fy=focal[1]*hh;
  const [ex,ey,ez]=eye,[rx,,rz]=right,[ux,uy,uz]=up,[vx,vy,vz]=look,[lx,ly,lz]=sun;
  const [hr,hg,hb]=horizon;
  let sunZ=vx*lx+vy*ly+vz*lz,sunX=hw+fx*(lx*rx+lz*rz)/sunZ,sunY=hh-fy*(lx*ux+ly*uy+lz*uz)/sunZ;
  const radius=fy*.086;
  const lobby=e.dist===94;
  const reuse=!transparent&&(lobby||(cached&&time-cached.time>=0&&time-cached.time<.166&&
    cached.key===eye.join()+look.join()&&cached.buffers.length===buffers.length&&
    cached.buffers.every((v,i)=>v===buffers[i])));
  if(transparent)pixels.fill(0);
  else if(!reuse||!cached)for(let j=0;j<height;j++){
   let a=sqrt(min(1,max(0,vy+(hh-j)*uy/fy)));
   let r=hr+(day*.11+.04+dusk*.13-hr)*a,g=hg+(.051+.503*day-dusk*.268-hg)*a,b=hb+(.158+.72*day-dusk*.27-hb)*a;
   pixels.fill(pack(r,g,b),j*width,(j+1)*width);
   if(sunZ>.25&&abs(sunY-j)<radius*5){
    for(let x=max(0,floor(sunX-radius*5)),end=min(width,ceil(sunX+radius*5));x<end;x++){
     let d=((j-sunY)**2+(x-sunX)**2)/(radius*radius),amount=(1-rain)*(d<=1?2.1:max(0,1/(d+.1)-.04));
     pixels[j*width+x]=pack(r+amount,g+.67*amount,b+.317*amount);
    }
   }
  }
  if(day<.45){
   for(let i=1;i<161;i++){
    let x=(i*213.78+rx*831)%width,y=(i*78.64+vy*fy)%height;
    if(x>=0&&y>0&&y<height*.45)pixels[floor(x)+floor(y)*width]=0xfff1eee7;
   }
  }
  // Coordenadas de câmera e recorte no plano próximo. Interpola 1/z na tela.
  const nx=new Float64Array(6),ny=new Float64Array(6),nz=new Float64Array(6);
  function triangle(x1,y1,z1,x2,y2,z2,x3,y3,z3,color,mode){
   z1=1/z1;z2=1/z2;z3=1/z3;
   x1=hw+x1*z1*fx;y1=hh-y1*z1*fy;
   x2=hw+x2*z2*fx;y2=hh-y2*z2*fy;
   x3=hw+x3*z3*fx;y3=hh-y3*z3*fy;
   const ax=x2-x1,ay=y2-y1,bx=x3-x1,by=y3-y1,det=ax*by-ay*bx;
   if(abs(det)<.24)return;
   let xl=max(0,ceil(min(x1,x2,x3))),xr=min(width-1,floor(max(x1,x2,x3)));
   let yt=max(0,ceil(min(y1,y2,y3))),yb=min(height-1,floor(max(y1,y2,y3)));
   if(xr<xl||yb<yt)return;
   let ia=by/det,ib=-ay/det,ja=-bx/det,jb=ax/det;
   let startA=(xl-x1)*ia+(yt-y1)*ja,startB=(xl-x1)*ib+(yt-y1)*jb;
   let dz1=z2-z1,dz2=z3-z1;
   for(let j=yt;j<=yb;j++,startA+=ja,startB+=jb){
    let a=startA,b=startB,idx=j*width+xl;
    for(let x=xl;x<=xr;x++,a+=ia,b+=ib,idx++){
     if(a<-.00001||b<-.00001||a+b>1.00001)continue;
     let d=z1+dz1*a+dz2*b;
     if(d>depth[idx]){
      if((mode===5||mode===6)&&(x+j)%4===0)continue;
      depth[idx]=d;
      if(mode===1){
       let v=sin(j*.51+time+sin(x*.022+time)*1.9)+cos(x*.06+j*.294);
       pixels[idx]=v>1.57?color+0x1c1818:v<-.95?color-0x080804:color;
      }else if(mode===8&&d>.11){
       let q=(x*17+j*37+(x*j%17))&7;
       pixels[idx]=q<2?color+0x030404:q===7?color-0x020404:color;
      }else pixels[idx]=color;
     }
    }
   }
  }
  const ambientR=.23+day*.41,ambientG=.31+day*.401,ambientB=.53+day*.271;
  function batch(arr){
   for(let i=0;i<arr.length;i+=30){
    let mode=arr[i+9];
    let x=arr[i]-ex,y=arr[i+1]-ey,z=arr[i+2]-ez;
    let u=arr[i+10]-ex,v=arr[i+11]-ey,w=arr[i+12]-ez;
    let j=arr[i+20]-ex,k=arr[i+21]-ey,l=arr[i+22]-ez;
    let a=x*vx+y*vy+z*vz,b=u*vx+v*vy+w*vz,c=j*vx+k*vy+l*vz;
    if(max(a,b,c)<.065||min(a,b,c)>e.dist)continue;
    let r=x*rx+z*rz,s=u*rx+w*rz,t=j*rx+l*rz;
    if(min(r*focal[0]-a,s*focal[0]-b,t*focal[0]-c)>0||max(r*focal[0]+a,s*focal[0]+b,t*focal[0]+c)<0)continue;
    let h=x*ux+y*uy+z*uz,o=u*ux+v*uy+w*uz,p=j*ux+k*uy+l*uz;
    if(min(h*focal[1]-a,o*focal[1]-b,p*focal[1]-c)>0||max(h*focal[1]+a,o*focal[1]+b,p*focal[1]+c)<0)continue;
    let normalX=arr[i+3],normalY=arr[i+4],normalZ=arr[i+5];
    let front=normalX*x+normalY*y+normalZ*z<0?1:-1;
    let lit=.09+max(0,(normalX*lx+normalY*ly+normalZ*lz)*front)*.74;
    let ambient=.865+normalY*front*.119;
    let R=arr[i+6],G=arr[i+7],B=arr[i+8];
    let red=R*(ambientR*ambient+light[0]*lit),green=G*(ambientG*ambient+light[1]*lit),blue=B*(ambientB*ambient+light[2]*lit);
    if(mode===1){red=.14+.11*day;green=.28+.369*day;blue=.42+.282*day}
    if(mode===2){red=R*1.16;green=G*1.16;blue=B*1.16}
    if(mode===5||mode===6){red=mode===5?.09:1;green=mode===5?1:.21;blue=mode===5?.73:.21}
    let X=(x+u+j)/3,Y=(y+v+k)/3,Z=(z+w+l)/3;
    for(let f=0;f<16&&fires[f+3];f+=4){
     let value=fires[f+3],amp=abs(value)/(2.8+1.42*((X+ex-fires[f])**2+(Y+ey-fires[f+1])**2+(Z+ez-fires[f+2])**2));
     red+=(R+.14)*amp*(value>0?1:.069);green+=(G+.14)*amp*(value>0?.47:.75);blue+=(B+.14)*amp*(value>0?.112:1);
    }
    if(mode===7||mode===9){
     const len=1/(sqrt(X*X+Y*Y+Z*Z)||1);
     const edge=1-min(1,abs(normalX*X+normalY*Y+normalZ*Z)*len);
     let rim=edge*edge*edge*(.09+.17*day);
     if(mode===9){
      let lam=front*(normalX*(lx-X*len)+normalY*(ly-Y*len)+normalZ*(lz-Z*len));
      rim+=max(0,lam*.5)**16*.49;
     }
     red+=rim+R*.076*day;green+=rim*.66+G*.047*day;blue+=rim*.41;
    }
    let fog=mode===1?0:max(0,min(1,(sqrt(X*X+Y*Y+Z*Z)/e.dist-.26)*1.352));
    fog=min(1,fog*fog*(3-2*fog)*(1+rain*.42));
    let color=pack(red+(hr-red)*fog,green+(hg-green)*fog,blue+(hb-blue)*fog);
    if(min(a,b,c)>=.065){triangle(r,h,a,s,o,b,t,p,c,color,mode);continue}
    let count=0;
    for(let edge=0;edge<3;edge++){
     let A=edge===0?a:edge===1?b:c,D=edge===0?b:edge===1?c:a;
     let ax=edge===0?r:edge===1?s:t,ay=edge===0?h:edge===1?o:p;
     if(A>=.065){nx[count]=ax;ny[count]=ay;nz[count++]=A}
     if((A>=.065)!==(D>=.065)){
      let ratio=(.065-A)/(D-A);
      nx[count]=ax+ratio*((edge===0?s:edge===1?t:r)-ax);
      ny[count]=ay+ratio*((edge===0?o:edge===1?p:h)-ay);nz[count++]=.065;
     }
    }
    for(let n=2;n<count;n++)triangle(nx[0],ny[0],nz[0],nx[n-1],ny[n-1],nz[n-1],nx[n],ny[n],nz[n],color,mode);
   }
  }
  if(reuse&&cached){pixels.set(cached.pixels);depth.set(cached.depth)}
  else{
   for(let b of buffers)if(b.show)batch(b.data);
   if(!transparent){
    if(!cached)cached={pixels:pixels.slice(),depth:depth.slice()};
    else{cached.pixels.set(pixels);cached.depth.set(depth)}
    cached.time=time;cached.key=eye.join()+look.join();cached.buffers=buffers.slice();
   }
  }
  batch(actors);
  if(hand.length){depth.fill(0);batch(hand)}
  ctx.putImageData(frame,0,0);
 }
 return {upload,render,dispose(){},soft:true};
}
if(typeof module!=='undefined')module.exports=Soft3D;
