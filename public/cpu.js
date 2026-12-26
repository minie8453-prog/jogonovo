'use strict';
// Rasterizador de reserva para navegadores sem WebGL. Mantém a mesma malha e a perspectiva.
function Soft3D(canvas,transparent=false){
 const ctx=canvas.getContext('2d',{alpha:transparent});
 if(!ctx)throw Error('O navegador não permite desenhar a cena.');
 const {floor,ceil,abs,min,max,hypot,sin,cos,sqrt}=Math;
 let frame,depth,pixels,width,height,cached=null;
 const texture=transparent?null:new Float32Array(256*256);
 if(texture){
  // Ruído com três escalas, amostrado no espaço do mundo sem gerar texturas por região.
  let seed=12345;
  for(const [period,amplitude] of [[32,.075],[9,.059],[2,.052]]){
   const size=Math.round(256/period),layer=new Float32Array(size*size);
   for(let i=0;i<layer.length;i++)layer[i]=((seed=Math.imul(seed,16807)>>>0)/4294967296-.5)*amplitude;
   for(let x=0;x<256;x++)for(let y=0;y<256;y++){
    const u=x*size/256,v=y*size/256,i=floor(u),j=floor(v),a=u-i,b=v-j;
    const row=k=>layer[k*size+i]*(1-a)+layer[k*size+(i+1)%size]*a;
    texture[256*y+x]+=(1-b)*row(j)+b*row((j+1)%size);
   }
  }
 }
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
  const [below,lightPower,cavern]=e.diveInfo||[0,0,0],dim=min(1,below/46);
  const [hr,hg,hb]=cavern>1.5?[.126,.024,.052]:below?[.02,.46-.41*dim,.58-.48*dim]:horizon.map((v,i)=>v*.5+(e.veil||horizon)[i]*.5);
  let sunZ=vx*lx+vy*ly+vz*lz,sunX=hw+fx*(lx*rx+lz*rz)/sunZ,sunY=hh-fy*(lx*ux+ly*uy+lz*uz)/sunZ;
  const radius=fy*.061;
  const lobby=e.dist===94;
  const reuse=!transparent&&((lobby&&cached?.lobby)||(!lobby&&!cached?.lobby&&cached&&time-cached.time>=0&&time-cached.time<.166&&
    cached.key===eye.join()+look.join()&&cached.buffers.length===buffers.length&&
    cached.buffers.every((v,i)=>v===buffers[i])));
  if(transparent)pixels.fill(0);
  else if(!reuse||!cached)for(let j=0;j<height;j++){
   let a=sqrt(min(1,max(0,vy+(hh-j)*uy/fy)));
   let r=hr+(day*.11+.04+dusk*.13-hr)*a,g=hg+(.051+.503*day-dusk*.268-hg)*a,b=hb+(.158+.72*day-dusk*.27-hb)*a;
   pixels.fill(pack(r,g,b),j*width,(j+1)*width);
   if(a>.1){
    const y=(hh-j)/fy,slope=1/(a*a+.143),drift=time*.29;
    for(let x=0;x<width;x+=2){
     let u=slope*((x-hw)/fx*rx+y*ux+vx)*31-drift,l=slope*((x-hw)/fx*rz+y*uz+vz)*31+drift*.46;
     let i=floor(u),k=floor(l),ix=(i+1)&255,iz=((k+1)&255)<<8;
     const dx=u-i,dz=l-k;
     i&=255;k=(k&255)<<8;
     const w=(texture[k+i]*(1-dx)+texture[k+ix]*dx)*(1-dz)+(texture[iz+i]*(1-dx)+texture[iz+ix]*dx)*dz;
     const weight=min(.93,max(0,(w+.006+rain*.023)*38))*min(1,(a-.12)*4);
     if(weight>0){
      const glow=(.149+.727*day)*(1-rain*.32)+min(.122,w*3.12);
      const color=pack(r+weight*(glow-r),g+weight*(glow*(.989-.246*dusk)-g),b+weight*(glow*(1.046-.355*dusk)+.102*(1-day)-b));
      pixels[j*width+x]=color;if(x+1<width)pixels[j*width+x+1]=color;
     }
    }
   }
   if(sunZ>.25&&abs(sunY-j)<radius*6){
    for(let x=max(0,floor(sunX-radius*6)),end=min(width,ceil(sunX+radius*6));x<end;x++){
     const d=((j-sunY)**2+(x-sunX)**2)/(radius*radius),amount=(1-rain)*(d<=1?1.24:max(0,.87/(d+.63)-.023));
     let col=pixels[j*width+x],warm=e.phase??day;
     pixels[j*width+x]=pack((col&255)/255+amount*(.46+warm*.54),((col>>8)&255)/255+.68*amount,((col>>16)&255)/255+amount*(1-.67*warm));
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
  // Cores dos cantos e profundidade do rio também passam pelo recorte de câmera.
  const attrs=new Float64Array(18),clipped=new Float64Array(18);
  let surface=0;
  function triangle(x1,y1,z1,x2,y2,z2,x3,y3,z3,color,mode,field=attrs,m=3,n=6){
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
   const r0=field[0],g0=field[1],b0=field[2];
   const ra=(field[m]-r0)*z2,ga=(field[m+1]-g0)*z2,ba=(field[m+2]-b0)*z2;
   const rb=(field[n]-r0)*z3,gb=(field[n+1]-g0)*z3,bb=(field[n+2]-b0)*z3;
   for(let j=yt;j<=yb;j++,startA+=ja,startB+=jb){
    let a=startA,b=startB,idx=j*width+xl;
    for(let x=xl;x<=xr;x++,a+=ia,b+=ib,idx++){
     if(a<-.00001||b<-.00001||a+b>1.00001)continue;
     let d=z1+dz1*a+dz2*b;
     if(d>depth[idx]){
      if((mode===5||mode===6)&&(x+j)%4===0)continue;
      depth[idx]=d;
      if(mode===1||mode===4||mode===13){
       const wave=sin(j*.61+time*1.612+sin(x*.038+time)*2.76)+cos(x*.107+j*.643+time*.78);
       const col=r0+(ra*a+rb*b)/d,edge=col+wave*.031;
       if(!below&&(edge<.044||col<1.52&&sin(edge*6.8+time*1.69+sin(x*.023))>.933+.035*col&&wave>.08))pixels[idx]=waterFoam;
       else{
        const L=min(1,max(0,1-col*.28)),sx=(x-hw)/fx,sy=(hh-j)/fy,unit=1/sqrt(1+sx*sx+sy*sy);
        const rise=(sy*uy+vy)*unit,tilt=min(1,abs(rise+wave*.034));
        const solar=max(0,min(1,((sx*rx+sy*ux+vx)*lx+(sx*rz+sy*uz+vz)*lz)*unit+tilt*ly));
        const shine=wave*.016+max(0,wave-1.63)*.23+solar**72*(.53+.36*wave);
        if(below){
         const window=max(0,min(1,(tilt-.636)*13)),sun=(.27+.73*day)*(1-.8*dim)*(1-.87*min(1,cavern));
         pixels[idx]=pack((.052+.19*window+shine)*sun,(.317+.41*window+shine)*sun,(.404+.49*window+shine)*sun);
        }else{
         const near=max(0,min(1,(15-1/(d*unit))/13)),off=max(0,min(1,(1/d-6)/33));
         const fresnel=(.045+.33*(1-tilt)**3)*(1-.37*off),clear=.61*L*near*(1-fresnel),bed=pixels[idx];
         const l=strength*(1-fresnel)*(1-clear),m=fresnel*(1-clear),q=clear/255;
         const shoal=L*(1-.81*off),blue=max(0,min(1,(col-3)/13)),glint=shine*.43;
         pixels[idx]=pack((.021+.087*shoal+glint)*l+hr*m*.72+(bed&255)*q,(.365+.31*shoal-.22*blue-.085*off+glint)*l+hg*m*.83+(bed>>8&255)*q,(.47+.15*shoal-.13*blue-.04*off+glint)*l+hb*m*.91+(bed>>16&255)*q);
        }
       }
      }else if(mode===8){
       const D=1/d;
       let grit=0;
       if(D<27){
        const u=ex+((x-hw)/fx*rx+(hh-j)/fy*ux+vx)*D;
        const v=ez+((x-hw)/fx*rz+(hh-j)/fy*uz+vz)*D;
        const grain=texture?.[(floor(u*62)&255)+((floor(v*62)&255)<<8)]||0;
        const patch=texture?.[(floor(u*14)&255)+((floor(v*14)&255)<<8)]||0;
        if(surface===19){
         grit=.027*sin(u*11+v*19+patch*66);
         const y=ey+((hh-j)/fy*uy+vy)*D;
         if(y<0&&y> -30){
          const arc=abs(sin(2.3*u+sin(v*1.9+time*.86))+cos(2.48*v+cos(u*1.7-time*.52)));
          grit+=.3*max(0,1-arc*4)**2*day*(1+y/30)*(1-.9*min(1,cavern));
         }
        }
        else if(surface===18||surface===21)grit=abs(patch+grain*.28)<.003?-.069:grain*.44;
        else grit=patch*(surface===17||surface===20?1.48:.73);
        grit=(grit+grain+((x*19+j*43+x*j%17&7)-3.5)*.004)*min(1,(27-D)*.085)*strength;
       }
       pixels[idx]=pack(r0+(ra*a+rb*b)*D+grit,g0+(ga*a+gb*b)*D+grit,b0+(ba*a+bb*b)*D+grit*.79);
      }else if((mode===14||mode===12||mode===15||mode===10||mode===11)&&d>.069){
       let q=(x*17+j*37+(x*j%17))&7;
       const D=1/d,U=floor((x-hw)*D*12/fx),V=floor(13*D+j*D*.028);
       const seed=Math.imul(9277,U)^Math.imul(V,35609);
       let grain=(Math.imul(seed^(seed>>>11),1103515245)>>>27)&7;
       if(mode===12)grain=(U+floor(j/23)+floor(V*.29))&7;
       let amt=grain*2+q;
       // Saturar cada canal antes de empacotar. Subtrair da cor empacotada
       // fazia as sombras profundas virarem pontos vermelhos à noite.
       const delta=amt<=5?-8:amt>=16?9:amt<=9?-4:0;
       pixels[idx]=!delta?color:pack(((color&255)+delta)/255,(((color>>8)&255)+delta*.88)/255,(((color>>16)&255)+delta*.64)/255);
      }else pixels[idx]=color;
     }
    }
   }
  }
  const strength=.38+.62*day-.21*rain;
  const waterFoam=pack(.88*strength,.944*strength,.872*strength);
  const ambientR=.23+day*.41,ambientG=.31+day*.401,ambientB=.53+day*.271;
  function batch(arr){
   for(let i=0;i<arr.length;i+=30){
    let mode=arr[i+9];surface=mode;if(mode>=16)mode=8;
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
    const water=mode===1||mode===4||mode===13;
    if(water){attrs[0]=R;attrs[3]=arr[i+16];attrs[6]=arr[i+26]}
    if(mode===8||mode===14){let wet=1-rain*.214;red*=wet;green*=wet;blue*=wet}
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
    let fog=(mode===1||mode===4||mode===13)?0:max(0,min(1,(sqrt(X*X+Y*Y+Z*Z)/e.dist-.19)*1.24));
    fog=min(1,fog*fog*(3-2*fog)*(1+rain*.42));
    if(below&&!water){
     const rad=max(.01,sqrt(X*X+Y*Y+Z*Z)),shine=lightPower?max(0,min(1,(a/rad-.68)*3.15))/(1+rad*rad*.012):0;
     const energy=mode===2?1:(1-.85*dim)*(1-.71*min(1,cavern))+shine;
     red*=energy*.78;green*=energy;blue*=energy*1.18;fog=min(.98,rad*(.021+dim*.021));
     if(cavern>1.5&&mode!==2){red+=R*.78;green+=G*.18;blue+=B*.09}
    }
    let color=pack(red+(hr-red)*fog,green+(hg-green)*fog,blue+(hb-blue)*fog);
    if(mode===8){
     const r=red/max(.001,R),g=green/max(.001,G),b=blue/max(.001,B);
     for(let q=0;q<3;q++){
      const at=i+10*q;
      const dx=arr[at]-ex,dy=arr[at+1]-ey,dz=arr[at+2]-ez;
      const dist=sqrt(dx*dx+dy*dy+dz*dz);
      let f=max(0,min(1,(dist/e.dist-.19)*1.24));
      f=min(1,f*f*(3-2*f)*(1+.42*rain)+min(1,dist/e.dist)*rain*.14);
      attrs[3*q]=r*arr[at+6]*(1-f)+hr*f;
      attrs[3*q+1]=g*arr[at+7]*(1-f)+hg*f;
      attrs[3*q+2]=b*arr[at+8]*(1-f)+hb*f;
     }
    }
    if(min(a,b,c)>=.065){triangle(r,h,a,s,o,b,t,p,c,color,mode);continue}
    let count=0;
    for(let edge=0;edge<3;edge++){
     let A=edge===0?a:edge===1?b:c,D=edge===0?b:edge===1?c:a;
     let ax=edge===0?r:edge===1?s:t,ay=edge===0?h:edge===1?o:p;
     if(A>=.065){
      if(water||mode===8)for(let q=0;q<3;q++)clipped[count*3+q]=attrs[edge*3+q];
      nx[count]=ax;ny[count]=ay;nz[count++]=A}
     if((A>=.065)!==(D>=.065)){
      let ratio=(.065-A)/(D-A);
      if(water||mode===8)for(let q=0;q<3;q++)clipped[count*3+q]=attrs[edge*3+q]*(1-ratio)+attrs[(edge+1)%3*3+q]*ratio;
      nx[count]=ax+ratio*((edge===0?s:edge===1?t:r)-ax);
      ny[count]=ay+ratio*((edge===0?o:edge===1?p:h)-ay);nz[count++]=.065;
     }
    }
    for(let n=2;n<count;n++)triangle(nx[0],ny[0],nz[0],nx[n-1],ny[n-1],nz[n-1],nx[n],ny[n],nz[n],color,mode,clipped,3*(n-1),3*n);
   }
  }
  if(reuse&&cached){pixels.set(cached.pixels);depth.set(cached.depth)}
  else{
   for(let b of buffers)if(b.show){batch(b.data);if(b.water)batch(b.water.data)}
   if(!transparent){
    if(!cached)cached={pixels:pixels.slice(),depth:depth.slice()};
    else{cached.pixels.set(pixels);cached.depth.set(depth)}
    cached.lobby=lobby;cached.time=time;cached.key=eye.join()+look.join();cached.buffers=buffers.slice();
   }
  }
  batch(actors);
  // Versão econômica dos feixes. A profundidade já rasterizada recorta os raios.
  if(!transparent&&!lobby&&sunZ>.55&&rain<.93){
   const warm=e.phase??day,scale=(1-rain)*(.56+.44*day)*.058;
   for(let y=0;y<height;y+=2)for(let x=0;x<width;x+=2){
    let dx=sunX-x,dy=sunY-y,d2=(dx*dx+dy*dy)/(fy*fy);
    if(d2>1.21||depth[y*width+x]>.46)continue;
    let air=0;
    for(let t=.036;t<.98;t+=.1){
     const i=floor(x+t*dx),j=floor(y+t*dy);
     if(i<0||j<0||i>=width||j>=height)break;
     if(!depth[j*width+i])air+=.1;
    }
    const amount=air*scale*(1-min(1,d2/1.21))/(1+2.86*d2);
    if(amount<.003)continue;
    for(let j=y;j<=y+1&&j<height;j++)for(let i=x;i<=x+1&&i<width;i++){
     const k=j*width+i,c=pixels[k];
     pixels[k]=pack((c&255)/255+amount*(.52+.48*warm),((c>>8)&255)/255+.816*amount,((c>>16)&255)/255+(1-.48*warm)*amount);
    }
   }
  }
  if(hand.length){depth.fill(0);batch(hand)}
  ctx.putImageData(frame,0,0);
 }
 return {upload,render,dispose(){},soft:true};
}
if(typeof module!=='undefined')module.exports=Soft3D;
