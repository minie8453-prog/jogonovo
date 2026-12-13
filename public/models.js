'use strict';
// Malhas facetadas em lotes. Cada vértice carrega posição, normal, cor e material.
const Art=(()=>{
 const {PI,sin,cos,sqrt,hypot,max,min,abs}=Math, TAU=PI*2;
 const rgb=c=>typeof c==='number'?[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]:c;
 const tint=(c,f)=>rgb(c).map(v=>v*f);
 const blend=(c,d,f)=>rgb(c).map((v,i)=>v*(1-f)+rgb(d)[i]*f);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const unit=v=>{let l=hypot(...v)||1;return v.map(x=>x/l)};
 const mul=(v,a)=>v.map(x=>x*a);
 const parts=new Map();
 class Mesh{
  constructor(size=3840){this.data=new Float32Array(size);this.reset()}
  reset(){this.size=0;this.mode=0;this.origin=[0,0,0];this.axes=null;return this}
  get a(){return this.data.subarray(0,this.size)}
  reserve(len){
   if(this.size+len>this.data.length){
    const data=new Float32Array(Math.max(this.data.length*2,this.size+len));
    data.set(this.data);this.data=data;
   }
   const offset=this.size;this.size+=len;return offset;
  }
  place(x=0,y=0,z=0,rot=0,scale=1){
   this.origin=[x,y,z];
   this.axes=[[scale*cos(rot),0,scale*sin(rot)],[0,scale,0],[-scale*sin(rot),0,scale*cos(rot)]];
  }
  pt(v){
   if(!this.axes)return v;
   let [a,b,c]=this.axes,[x,y,z]=v,o=this.origin;
   return [o[0]+x*a[0]+y*b[0]+z*c[0],o[1]+x*a[1]+y*b[1]+z*c[1],o[2]+x*a[2]+y*b[2]+z*c[2]];
  }
  // Transformações locais de juntas. Frente do viajante: -Z.
  joint(o,yaw,pitch,roll,draw,scale=1){
   const prev=this.axes,base=this.origin,orig=this.pt(o);
   const c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll);
   const axes=[[cr*c-sr*sp*s,sr*cp,cr*s+sr*sp*c],
    [-sr*c-cr*sp*s,cr*cp,-sr*s+cr*sp*c],[-cp*s,-sp,cp*c]];
   this.axes=axes.map(([x,y,z])=>prev?
    [0,1,2].map(j=>scale*(x*prev[0][j]+y*prev[1][j]+z*prev[2][j])):[x*scale,y*scale,z*scale]);
   this.origin=orig;
   draw();
   this.axes=prev;this.origin=base;
  }
  // Cacheia as partes rígidas em coordenadas locais, animando só a pose.
  piece(id,bake){
   let src=parts.get(id);
   if(!src){const m=new Mesh();bake(m);src=new Float32Array(m.a);parts.set(id,src)}
   const [[a,b,c],[d,e,f],[h,i,j]]=this.axes||[[1,0,0],[0,1,0],[0,0,1]],[ox,oy,oz]=this.origin;
   const inv=1/hypot(a,b,c);let off=this.reserve(src.length);const out=this.data;
   for(let r=0;r<src.length;r+=10){
    let x=src[r],y=src[r+1],z=src[r+2],nx=src[r+3],ny=src[r+4],nz=src[r+5];
    out[off++]=ox+a*x+d*y+h*z;out[off++]=oy+b*x+e*y+i*z;out[off++]=oz+c*x+f*y+j*z;
    out[off++]=(a*nx+d*ny+h*nz)*inv;out[off++]=(b*nx+e*ny+i*nz)*inv;out[off++]=(c*nx+f*ny+j*nz)*inv;
    out[off++]=src[r+6];out[off++]=src[r+7];out[off++]=src[r+8];out[off++]=this.mode||src[r+9];
   }
  }
  // Superfície costurada por anéis elípticos. Cada anel pode ter cor própria.
  shape(rows,col,n=10,m=7,curve=1){
   let prev;
   const rounded=v=>curve===1?v:Math.sign(v)*abs(v)**curve;
   for(const [y,rx,rz,x=0,z=0,ch=col] of rows){
    let ring=[];
    for(let i=0;i<n;i++){
     let a=i*TAU/n;ring.push([x+rounded(sin(a))*rx,y,z-rounded(cos(a))*rz]);
    }
    if(prev)for(let i=0;i<n;i++){
     const j=(i+1)%n;
     if(prev.h)this.tri(prev.p[i],ring[i],prev.p[j],ch,m);
     if(rx)this.tri(prev.p[j],ring[i],ring[j],ch,m);
    }
    prev={p:ring,h:rx};
   }
  }
  ball(x,y,z,w,h,d,c,m=7,n=9,l=5){
   const rows=[];
   for(let j=0;j<=l;j++){
    let a=PI*j/l,r=j===l?0:sin(a);
    rows.push([y-cos(a)*h,w*r,d*r,x,z]);
   }
   this.shape(rows,c,n,m);
  }
  thread(points,r,c,n=6,m=7){
   for(let i=1;i<points.length;i++)this.log(points[i-1],points[i],Array.isArray(r)?r[i-1]:r,Array.isArray(r)?r[i]:r,c,n,m);
  }
  // Bisel para fivelas e acessórios.
  plate(x,y,z,w,h,d,c,m=7){
   const w2=w/2,d2=d/2,b=min(h*.12,w*.12,d*.2);
   this.shape([[y-h*.5,0,0,x,z],[y-h*.5,w2-b,d2-b,x,z],[y-h*.5+b,w2,d2,x,z],[y+h*.5-b,w2,d2,x,z],[y+h*.5,w2-b,d2-b,x,z],[y+h*.5,0,0,x,z]],c,8,m,.37);
  }
  disc(x,y,z,r,d,c,m=7,n=12){
   this.log([x,y,z+d*.5],[x,y,z-d*.5],r,r*.955,c,n,m);
  }

  tri(a,b,c,col,m=0){
   a=this.pt(a);b=this.pt(b);c=this.pt(c);
   const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2];
   let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
   const inv=1/(sqrt(nx*nx+ny*ny+nz*nz)||1),v=rgb(col);
   nx*=inv;ny*=inv;nz*=inv;
   let i=this.reserve(30);const data=this.data;
   for(let j=0;j<3;j++){
    const p=j===0?a:j===1?b:c;
    data[i++]=p[0];data[i++]=p[1];data[i++]=p[2];data[i++]=nx;data[i++]=ny;data[i++]=nz;
    data[i++]=v[0];data[i++]=v[1];data[i++]=v[2];data[i++]=this.mode||m;
   }
  }
  quad(a,b,c,d,col,m=0){this.tri(a,b,c,col,m);this.tri(a,c,d,col,m)}
  box(x,y,z,w,h,d,c,m=0,tilt=0){
   const p=[];
   for(let j of [-1,1])for(let k of [-1,1])for(let i of [-1,1]){
    let u=i*w/2,v=j*h/2;p.push([x+u*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+u*sin(tilt),z+k*d/2]);
   }
   for(let [a,b,f,g] of [[4,6,7,5],[0,1,3,2],[2,3,7,6],[1,0,4,5],[0,2,6,4],[3,1,5,7]])this.quad(p[a],p[b],p[f],p[g],c,m);
  }
  log(a,b,rad,rt,c,N=7,m=0){
   const v=unit(sub(b,a)),u=unit(cross(abs(v[1])>.95?[1,0,0]:[0,1,0],v)),w=cross(v,u);
   let p,q;
   for(let i=0;i<=N;i++){
    let t=i*TAU/N,r=add(mul(u,cos(t)),mul(w,sin(t))),A=add(a,mul(r,rad)),B=add(b,mul(r,rt));
    if(i){this.tri(p,A,B,c,m);if(rt){this.tri(p,B,q,c,m);this.tri(b,q,B,c,m)}this.tri(a,A,p,c,m)}
    p=A;q=B;
   }
  }
  gem(x,y,z,w,h,d,c,m=0,N=6){
   const ring=(i,j)=>[x+w*cos((i+j*.36)*TAU/N)*(j?.84:1),y+h*(j?.34:-.34),z+d*sin((i+j*.36)*TAU/N)*(j?.84:1)];
   for(let i=0;i<N;i++){
    let a=ring(i,0),b=ring(i+1,0),l=ring(i,1),r=ring(i+1,1);
    this.tri(a,l,b,c,m);this.tri(l,r,b,c,m);this.tri([x,y+h,z],r,l,c,m);this.tri([x,y-h,z],a,b,c,m);
   }
  }
 }
 function tree(g,b,r){
  // Variações de copa e galhos reutilizadas entre regiões.
  const v=Math.floor(r*10);
  g.piece('tree-'+b+'-'+v,m=>canopy(m,b,(v+.5)/10));
 }
 function canopy(g,b,r){
  const wood=b===2?0x5b3633:0x774331;
  if(b===3){
   g.shape([[-.41,.42,.428],[2.98,.33,.33],[3.28,.23,.23],[3.36,0,0]],0x43915b,8,0);
   for(let i=0;i<6;i++){
    let x=.369*sin(i*TAU/6),z=.369*cos(i*TAU/6);
    g.log([x,.16,z],[x*.83,3.11,z*.83],.046,.035,0x80b84e,4);
   }
   for(let j of [-1,1]){
    let h=1.52+j*.31;
    g.thread([[0,h,0],[j*.69,h,0],[j*.83,h+.2,0],[j*.83,h+.88,0]],[.186,.228,.229,.176],0x6caf62,6,0);
    for(let i=-1;i<=1;i++)g.gem(j*.83+.103*i,h+.916,.061*i,.116,.16-.035*abs(i),.12,i===0?0xffc438:0xe74659,0,4);
   }return;
  }
  g.shape([[-.48,.57,.51],[.327,.324,.325],[1.47,.261,.265,.103,0],[3.92,.136,.153,-.074,.1]],wood,8,0);
  for(let j=0;j<4;j++){
   const a=j*TAU/4+.26;
   g.log([0,.397,0],[cos(a)*.89,-.143,sin(a)*.89],.209,.081,j%2?wood:0x945532,4);
  }
  if(b===2||b===0&&r<.32){
   for(let i=0;i<5;i++){
    const h=1.255+i*.855,w=(1.88-i*.26)*(1+.11*sin(i*11+r)),N=16;
    const ring=[],c=[0x165044,0x1e6655,0x2d7b5d,0x41976c,0x76af6e][i];
    for(let j=0;j<N;j++){
     const a=j*TAU/N+i*2.33,l=w*(j%2?.663:1+.08*sin(a*17));
     ring.push([sin(a)*l,h+(j%2?.246:-.122)+.1*cos(a*3),cos(a)*l]);
    }
    for(let j=0;j<N;j++){
     const a=ring[j],d=ring[(j+1)%N],tip=[.07*sin(i*2),h+1.987,0];
     g.tri(a,d,tip,tint(c,j%2?1.08:.913),0);
     g.tri(a,d,[0,h+.25,0],tint(c,.58),0);
     if(b===2){
      const snow=p=>[p[0]*.797,p[1]*.803+tip[1]*.197-.092,p[2]*.797];
      g.tri(snow(a),snow(d),[tip[0],tip[1]+.118,0],j%2?0xc7e0e7:0xf5fff3);
     }
    }
   }return;
  }
  const col=[r>.72?0xe5962d:0x79a937,r>.64?0xffb731:0xe86892,0x357476,0x76a858,0x40886f][b];
  for(let i=0;i<5;i++){
   let a=i*TAU/5+r*4,x=cos(a)*1.273,z=sin(a)*1.273,h=3.151+sin(a*5.7)*.522;
   g.log([.073,1.57+i*.16,0],[x,h,z],.178,.082,wood,5);
   g.gem(x,h+.52,z,1.39,1.29,1.32,tint(col,.72+i*.058));
   g.gem(x*1.54,h+.321,z*1.54,.688,.722,.776,tint(col,.76+i*.062),0,5);
   g.gem(x*.91,h+1.236,z*.91,1.197,.897,1.097,tint(col,1.131),0,5);
   if(b===4){
    for(let j=-1;j<=1;j++){
     const X=cos(a+.23*j),Z=sin(a+.23*j);
     g.log([X*2.01,h-1.707+.41*sin(i+j),Z*2.01],[X*2.17,h+.861,Z*2.17],.038,.379,j===0?0x3e8a66:0x77b068,5,3);
    }
   }else if(b===1||b===0&&r>.53){
    for(let j=-1;j<=1;j++)g.gem(x*1.55+.245*j,h-.206+.168*sin(j*4+i),z*1.55+.172*j,.116,.148,.133,b===0?0xff572b:0xffdf9a,0,4);
   }
  }
  g.gem(0,4.673,0,1.822,1.456,1.829,tint(col,1.19));
 }
 const coats=[0x187d80,0xc64731,0x845498,0x305097,0xda8427];
 const ink=0x211a2a,brass=0xf7b555,gilt=0xffdf87,boot=0x432936,hide=0x77402e,saddle=0xac6236,face=0xffb881,berry=0xe44731;
 function head(g,npc){
  const hair=npc?0xe5e1cb:0x482533,lock=npc?0xffefd1:0x67313a;
  // Menton, pomos, testa, têmporas.
  g.shape([[-.224,0,0,0,-.043],[-.198,.117,.117,0,-.049,0xd17c59],
   [-.151,.184,.181,0,-.03,0xf89b67],[-.059,.241,.224,0,-.01,0xffad77],
   [.035,.249,.226,0,0],[.133,.239,.214],[.187,.185,.16],[.21,0,0]],face,16,7,.82);
  g.ball(0,-.045,-.238,.042,.03,.033,0xf59765,7,10,5);
  for(let j of [-1,1]){
   g.ball(.24*j,-.022,.003,.053,.077,.055,0xee9166);
   g.ball(.254*j,-.02,-.035,.025,.045,.022,0xbe5e43);
   if(j===-1){g.ball(.258*j,-.085,-.006,.024,.029,.024,gilt,9)}
   for(let l=0;l<3;l++){
    const u=.121+.026*l;
    g.disc(u*j,-.065+.013*(l%2),-.217+l*.016,.0075,.009,0xbb5b49,7,5);
   }
   g.thread([[j*.058,.086,-.231],[j*.104,.107,-.228],[j*.166,.093,-.197]],[.012,.018,.007],hair);
  }
  g.thread([[-.073,-.105,-.213],[-.035,-.121,-.218],[.034,-.119,-.22],[.081,-.098,-.216]],[.006,.01,.009,.004],0x843e3a,5);
  if(npc){
   g.ball(0,-.177,-.11,.221,.165,.17,hair);
   for(let j of [-1,1])g.thread([[.01*j,-.081,-.26],[.087*j,-.092,-.259],[.194*j,-.067,-.21]],[.036,.042,.005],0xfff2da,7);
  }
  g.ball(0,.102,.063,.278,.258,.25,hair,7,13,7);
  // Mechas esculpidas com pontas e volumes assimétricos.
  for(let j=0;j<13;j++){
   let a=(j-6)*.394,s=sin(a),c=cos(a);
   const l=.19+.054*cos(j*4.7);
   g.thread([[s*.144,.295,c*.139],[s*.23,.134,c*.22],[s*.256,-.011,c*.229],[s*.257+.046,-l*.85,c*.226+.058]],[.068,.096,.07,.004],j%3?hair:lock,6);
  }
  for(let j=0;j<9;j++){
   let f=(j-4)*.058,dep=-.264+1.95*f*f;
   g.thread([[f-.03,.242,dep+.047],[f-.018,.185,dep],[f+.023,.112+.022*sin(3.87*j),dep+.004]],[.028,.051,.003],j%2?hair:lock,6);
  }
  for(let j=0;j<7;j++){
   let f=j*.073-.215;
   g.thread([[f,.222,.053],[f-.014,.303+.04*sin(j*7),.018],[f+.073,.379+.052*sin(j*2),.086]],[.088,.064,.006],j%3?hair:lock);
  }
  // Tira de couro e óculos de latão com lentes esmaltadas.
  g.shape([[.153,.292,.283],[.181,.302,.296],[.239,.277,.273]],0x66322b,18,7);
  g.log([-.145,.202,-.30],[.145,.202,-.30],.021,.021,brass,6,9);
  for(let j of [-1,1])g.joint([.121*j,.205,-.269],-.31*j,.24,0,()=>{
   g.disc(0,0,0,.123,.059,boot,7,16);
   g.disc(0,0,-.028,.116,.043,brass,9,16);
   g.disc(0,0,-.052,.091,.013,0x162337,7,16);
   g.disc(0,0,-.061,.077,.008,0x246382,9,14);
   g.tri([-.074,.006,-.066],[.05,.052,-.066],[-.036,.066,-.066],0x7cdddb,2);
   g.disc(-.039,.038,-.069,.011,.005,0xfff9c3,2,7);
   g.disc(.052*j,-.033,-.067,.007,.005,0x53d2e6,2,5);
  });
  g.thread([[-.248,.193,.021],[-.36,.36,.087],[-.357,.478,.179]],[.024,.043,.001],0xf2a533,5);
  g.thread([[-.255,.206,.045],[-.393,.279,.099],[-.474,.367,.124]],[.013,.036,.001],0x46c5b0,5);
 }
 function eyes(g){
  for(let j of [-1,1]){
   g.joint([j*.107,.007,-.213],-.375*j,0,0,()=>{
    g.ball(0,0,.001,.051,.07,.021,ink,7,9,5);
    g.ball(0,-.004,-.004,.046,.061,.02,0xffefcd,7,9,5);
    g.ball(-.003,-.002,-.019,.034,.054,.018,0x372337,7,9,5);
    g.ball(-.003,-.025,-.025,.028,.029,.013,0x357078);
    g.ball(-.003,.008,-.028,.026,.035,.011,0x191a29);
    g.disc(-.012,.025,-.04,.013,.004,0xfffcec,2,7);
    g.disc(.012,-.024,-.04,.006,.003,0xa3fff0,2,6);
   });
  }
 }
 function body(g,c){
  const lining=tint(c,.65);
  g.shape([[.53,0,0],[.55,.255,.188],[.611,.266,.19,0,0,lining],[.64,.263,.185,0,0,brass],
   [.744,.203,.153],[.904,.225,.178],[1.101,.279,.168],[1.201,.184,.132],[1.22,0,0]],c,12,7,.82);
  // Ceinture, túnica, bolsos e costuras.
  g.shape([[.682,.253,.19],[.704,.243,.192,0,0,saddle],[.778,.243,.19,0,0,boot],[.789,.232,.177,0,0,saddle]],hide,12,7,.84);
  g.plate(0,.735,-.195,.116,.086,.027,brass,9);
  g.plate(0,.735,-.218,.071,.047,.024,hide);
  g.plate(.184,.688,-.153,.131,.143,.089,hide);
  g.plate(.184,.732,-.197,.14,.069,.027,saddle);
  g.disc(.184,.705,-.217,.014,.012,gilt);
  for(let j of [-1,1]){
   g.thread([[j*.199,1.155,.115],[j*.196,1.194,-.02],[j*.192,1.127,-.151],[j*.147,.824,-.157],[j*.211,.756,.037]],[.049,.047,.041,.037,.035],hide,6);
   g.plate(j*.174,1.001,-.19,.077,.058,.026,brass,9);
   g.plate(j*.174,1.001,-.208,.052,.027,.019,hide);
   g.thread([[j*.031,.81,-.16],[j*.035,1.1,-.185]],.008,0xfed689,4);
   for(let i=0;i<3;i++)g.disc(j*.052,.852+i*.084,-.178-i*.007,.013,.01,gilt,9,6);
  }
  g.plate(0,.949,.225,.492,.555,.307,hide);
  g.plate(0,.859,.358,.43,.303,.148,saddle);
  g.plate(0,1.06,.393,.456,.184,.112,0x86422e);
  g.plate(0,.986,.46,.377,.017,.018,brass);
  g.log([-.325,1.213,.265],[.325,1.213,.265],.101,.101,0x91bdac,12);
  for(let j of [-1,1]){
   g.log([j*.196,1.213,.265],[j*.249,1.213,.265],.108,.108,boot,10);
   g.log([j*.321,1.213,.265],[j*.336,1.213,.265],.071,.07,0x44706a,10);
   g.plate(.144*j,.952,.448,.038,.38,.04,boot);
   g.plate(.144*j,.918,.475,.063,.071,.04,brass,9);
   g.plate(.144*j,.918,.495,.034,.044,.016,boot);
  }
  g.ball(-.266,.84,.236,.086,.134,.104,0x368790,9);
  g.log([-.264,.937,.239],[-.264,1.007,.239],.048,.042,brass);
  g.disc(0,.925,.438,.078,.017,brass,9);
  g.disc(0,.925,.453,.059,.012,0x21475c);
  g.tri([-.01,.988,.462],[.022,.912,.462],[-.019,.923,.462],0x80ffdb,2);
  g.tri([.012,.861,.462],[.019,.928,.462],[-.02,.919,.462],0xfeb25d,9);
  const scarf=c===coats[1]?0x2dcdba:berry;
  g.shape([[1.033,.116,.168,0,-.064],[1.107,.238,.23,0,-.022,0xac3934],
   [1.16,.275,.215,0,-.016,scarf],[1.21,.267,.208,0,0,tint(scarf,1.13)],[1.249,.18,.168,0,0,scarf],[1.258,0,0]],scarf,13);
  g.disc(.082,1.146,-.24,.043,.025,gilt,9,8);
  g.disc(.082,1.146,-.259,.024,.018,0x51efe3,2,6);
 }
 function shoe(g){
  g.shape([[-.102,0,0,0,-.035],[-.102,.107,.175,0,-.051,ink],[-.057,.115,.18,0,-.055,ink],[-.044,.118,.179,0,-.055,saddle],
   [.021,.107,.174,0,-.046,hide],[.063,.092,.101,0,0,hide],[.137,.1,.109,0,0,boot],[.154,.118,.121,0,0,saddle],[.195,.119,.122,0,0,hide],[.2,0,0]],boot,10,7,.68);
  for(let j=0;j<2;j++)g.log([-.066,.057+.046*j,-.099],[.066,.057+.046*j,-.099],.013,.013,brass,5);
 }
 function hero(g,col,step=0,swing=0,tool='hand',npc=false,pose={}){
  const c=coats[col]||coats[0],t=pose.time||0,air=pose.air||0,swim=pose.swim||0,stride=pose.stride??abs(step);
  const breath=.011*sin(2.83*t),turn=pose.turn||0,lift=pose.lift||0;
  const bob=.039*abs(step)+breath-.057*air-.04*swim,lean=-(stride*.107+.092*swing+.48*swim);
  const hip=.658+bob;
  for(let j of [-1,1]){
   const phase=j*step,raise=max(0,phase)*.169+air*(j>0?.19:.034);
   const foot=[j*.135,.104+raise+.18*swim,phase*.301+(air*.135+swim*.16)*j];
   const k=[j*.147,.381+bob+raise*.74,(phase*.13-.065-raise*.61)-.134*air];
   g.log([j*.113,hip,0],k,.133,.098,0x353447,8,7);
   g.ball(...k,.106,.098,.108,0x42425c,7,7,4);
   g.log(k,foot,.096,.074,0x292639,8,7);
   g.joint(foot,j*.09,-raise*.78,0,()=>g.piece('boots',shoe));
  }
  g.joint([0,hip,0],-.13*step+.32*turn,lean,-.045*step,()=>{
   g.joint([0,-.658,0],0,0,0,()=>g.piece('coat'+col,m=>body(m,c)));
   const flutter=sin(t*4.2)*.037;
   for(let j=0;j<2;j++){
    const p0=[-.186,.52,.092],p1=[-.345,.495,.31],p2=[-.48-j*.05,.407+flutter+.055*j,.485+stride*.14];
    const p3=[-.62+j*.08,.329+.05*sin(t*4+j)+.08*j,.635+stride*.25];
    const top=[p0,p1,p2,p3],edges=top.map(([x,y,z],i)=>[x+.025,y-.096+i*.009,z+.032]);
    for(let i=0;i<3;i++)g.quad(top[i],edges[i],edges[i+1],top[i+1],j?0xff7544:berry,7);
   }
   g.joint([0,.766+breath*.46,-.014],.105*sin(t*.89)+.086*step-.24*turn,.042*sin(1.5*t)+.046-.09*lift,-.06+.023*cos(t),()=>{
    g.piece('face'+npc,m=>head(m,npc));
    const blink=1-.954*max(0,1-abs(t%3.76-1.8)/.112);
    g.joint([0,0,0],0,0,0,()=>{
     if(blink<.997)g.axes[1]=mul(g.axes[1],blink);
     g.piece('eyes',eyes);
    });
   });
   for(let j of [-1,1]){
    const carry=j>0&&tool!=='hand',use=j>0?lift:0;
    let shoulder=[j*.244,.428,.009],elbow=[j*.325,.167+.07*abs(step),.048-j*.13*step];
    let fist=[j*.337,-.029+(carry?.095:0)+.073*abs(step),-.126-j*.26*step-(carry?.094:0)];
    if(j>0&&pose.wrist){
     const f=pose.wrist;
     elbow=[.344+f[0]*.16,.248+f[1]*.42,f[2]*.4+.075];
     fist=f;
    }
    if(swim){
     elbow=[j*.48,.385-.079*step*j,-.153];
     fist=[j*.51,.314+.101*step*j,-.342*step*j-.189];
    }
    if(air&&!swing)fist[0]+=j*.183*air;
    g.log(shoulder,elbow,.119,.094,c,8,7);
    g.ball(...shoulder,.119,.104,.132,tint(c,1.08),7,8,4);
    g.ball(...elbow,.103,.103,.103,tint(c,.78),7,7,4);
    let L=u=>elbow.map((v,i)=>v+(fist[i]-v)*u);
    g.log(L(.02),L(.55),.103,.076,c,8,7);
    g.log(L(.27),L(.42),.108,.102,0xf8c889,8,7);
    g.log(L(.42),L(.89),.106,.081,boot,8,7);
    g.log(L(.69),L(.78),.098,.098,brass,7,9);
    g.ball(...fist,.098,.102,.096,hide,7,8,4);
    for(let q=0;q<3;q++)g.ball(fist[0],fist[1]+(q-1)*.045,fist[2]-.065,.077,.026,.036,0x5c3130,7,6,3);
    g.ball(fist[0]-j*.053,fist[1]+.051,fist[2]-.06,.046,.06,.046,saddle,7,6,3);
    if(carry&&!swim)implement(g,tool,fist,pose.angles||[0,-.55,.082],.845,t);
   }
  });
 }

 function steel(g,outline,center,metal,edge,thick=.043){
  const rim=outline.map(([x,y])=>[x,y,0]);
  for(let j of [-1,1]){
   const core=[center[0],center[1],j*thick*1.55],inset=rim.map(([x,y])=>[.83*x+.17*center[0],.83*y+.17*center[1],j*thick]);
   for(let i=0;i<rim.length;i++){
    const k=(i+1)%rim.length;
    g.tri(inset[i],core,inset[k],metal[i%metal.length],9);
    g.quad(rim[i],inset[i],inset[k],rim[k],edge[i%edge.length],9);
   }
  }
 }
 function itemModel(g,k){
  const blue=0x245268,metal=[0x89adbb,0x618699,0x4d647d,0x849cad],edge=[0xd0eef0,0xf1feff,0xa3c9cf,0xb9dbe7];
  if(k==='fruit'){
   g.ball(0,.07,0,.106,.107,.107,0xde3044,7,10,6);
   g.ball(.049,.102,-.018,.07,.084,.078,0xf54739);
   g.log([0,.14,0],[.021,.218,0],.01,.012,hide);
   g.gem(-.043,.193,0,.071,.028,.042,0x8ec844);return;
  }
  if(k==='stew'){
   g.shape([[-.054,0,0],[-.033,.098,.098],[.078,.167,.167],[.094,.164,.164,0,0,brass],[.096,0,0,0,0,0xff9928]],saddle,13);
   for(let i=0;i<10;i++)g.gem(.11*cos(i*4),.093,.085*sin(i),.018,.012,.02,i%2?0xffd57b:0x7cad39);return;
  }
  const y=k==='sword'?.146:k==='torch'?.474:.601;
  g.log([0,-.207,0],[0,y+.041,0],.037,.046,saddle,9,7);
  g.log([0,-.219,0],[0,-.175,0],.055,.045,brass,9,9);
  for(let l=0;l<9;l++){
   const v=-.175+l*.034;g.log([0,v,0],[0,v+.033,0],.048,.043,l%3===0?0x64373a:0x48293a,9,7);
  }
  for(let l of [.134,y-.113,y-.07]){
   g.log([0,l,0],[0,l+.031,0],.054,.052,brass,9,9);
  }
  if(k==='sword'){
   g.gem(0,-.206,0,.064,.083,.064,blue,9);
   steel(g,[[-.066,.209],[-.081,.389],[-.055,1.041],[0,1.211],[.055,1.041],[.081,.389],[.066,.209]],[0,.56],[0xcee7ed,0xe4f4ff,0xf0ffff,0x95b1c6,0x5587a7,0x88b3cb],edge,.026);
   for(let j of [-1,1]){
    g.tri([-.01,.31,j*.041],[.01,.31,j*.041],[0,1.04,j*.033],0x4ff6eb,2);
    g.thread([[0,.194,0],[j*.144,.202,0],[j*.23,.27,.002]],[.058,.029,.003],brass,6,9);
    g.gem(0,.207,j*.053,.066,.096,.03,brass,9,5);g.gem(0,.207,j*.081,.035,.052,.018,0x3dfada,2,5);
   }
  }else if(k==='axe'){
   steel(g,[[-.041,.53],[-.12,.52],[-.246,.384],[-.313,.504],[-.34,.64],[-.322,.742],[-.21,.703],[.068,.688],[.085,.55]],[0,.613],metal,edge,.047);
   g.plate(.092,.609,0,.101,.139,.135,0x4b606d,9);
   g.plate(.141,.609,0,.031,.154,.139,0xadced3,9);
   g.log([0,.518,0],[0,.721,0],.075,.072,0x57373a,9,7);
   for(let j of [-1,1]){
    g.disc(0,.623,j*.067,.042,.026,brass,9,8);
    g.disc(0,.623,j*.082,.022,.021,0x4de8d0,2,7);
    g.tri([-.19,.615,j*.045],[-.138,.659,j*.054],[-.103,.592,j*.055],brass,9);
   }
  }else if(k==='pick'){
   for(let j of [-1,1]){
    steel(g,[[0,.524],[j*.167,.526],[j*.301,.481],[j*.426,.405],[j*.324,.553],[j*.196,.624],[0,.662]],[j*.151,.584],metal,edge,.029);
   }
   g.plate(0,.583,0,.139,.165,.159,boot);
   g.plate(0,.598,0,.087,.168,.169,brass,9);
   g.gem(0,.598,0,.052,.066,.113,0x44eed0,2,5);
  }else if(k==='torch'){
   g.log([0,.357,0],[0,.561,0],.072,.122,0x492b38,9);
   for(let i=0;i<3;i++)g.log([0,.407+i*.057,0],[0,.427+i*.057,0],.099+i*.017,.103+i*.017,brass,9,9);
  }
 }
 function implement(g,k,point,angles=[0,-.32,.04],scale=1,t=0){
  if(!k||k==='hand')return;
  g.joint(point,...angles,()=>{
   g.piece('item-'+k,m=>itemModel(m,k));
   if(k==='torch')flames(g,t,.44,.52);
  },scale);
 }
 function flames(g,t,s,y=0){
  for(let i=0;i<7;i++){
   let a=i*2.4,x=sin(a)*s*.22,z=cos(a)*s*.22,h=s*(.54+.16*sin(a+t*7)+.056*cos(i+t*15));
   if(i===0){x=z=0;h=.97*s}
   g.shape([[y,s*.12,s*.12,x,z,0xff541c],[y+h*.23,s*.17,s*.18,x,z,0xff8021],[y+h*.49,s*.122,s*.12,x+s*.052*sin(a+t*6),z,0xffcb36],[y+h*.76,.067*s,.057*s,x+s*.072*sin(a+t*8),z,0xff9125],[y+h,0,0,x+s*.178*sin(a+t*5),z+.055*s,0xf4501d]],0xff9326,6,2);
   g.gem(x*1.42,y+.2*s,z*1.42,.123*s,.3*h,.14*s,0xffda6d,2,5);
  }
 }

 function node(g,n){
  let {x,y,z,b,k,r}=n;
  g.place(x,y,z,k==='shop'?2.47:r*TAU,k==='tree'?.83+r*.39:1);
  if(k==='tree')return tree(g,b,r);
  if(k==='twig'){
   g.log([-.52,.05,-.23],[.53,.23,.25],.117,.081,0x8b512c);g.log([0,.11,0],[.1,.276,-.34],.07,.05,0xab723b);
   g.log([.528,.23,.25],[.545,.232,.259],.069,.068,0xf5bb6a);
   g.gem(.112,.294,-.351,.079,.057,.184,0x7ac638,0,4);
   g.gem(.018,.271,-.363,.165,.044,.069,0xaac442,0,4);
  }else if(k==='pebble'){
   g.gem(0,.126,0,.358,.29,.32,0x969eab);
   g.gem(.23,.05,.162,.19,.135,.133,0xcfcbba,0,4);
  }else if(k==='bush'){
   g.gem(0,.364,0,.806,.61,.748,0x2a733a);
   for(let j=0;j<9;j++){
    const x=.601*sin(j*2.4),y=.567+.171*cos(j*4),z=.557*cos(j*2.4);
    g.gem(x,y-.076,z,.426,.391,.41,j%2?0x61a13b:0x8db031,0,5);
    g.gem(x*1.37,y+.16,z*1.37,.135,.123,.132,0xde203d,0,5);
    g.gem(x*1.371+.095,y+.19,z*1.372,.086,.093,.103,0xff4231,0,4);
   }
  }else if(k==='shop'){
   for(let i of [-1,1]){
    g.log([i*1.41,-.36,0],[i*1.41,2.93,0],.081,.082,0x77452a);
    g.gem(i*1.41,2.94,0,.112,.216,.112,brass);
    g.log([i*1.41,1.16,0],[i*1.41,1.36,0],.094,.094,brass);
    g.log([i*1.41,1.67,0],[i*1.41,2.47,-.99],.052,.049,hide);
    g.thread([[i*1.36,2.43,-.775],[i*1.36,2.02,-.775]],.018,boot);
    g.shape([[1.641,0,0,i*1.36,-.775],[1.7,.117,.117,i*1.36,-.775],[1.952,.117,.117,i*1.36,-.775,0xffca58],[2.063,0,0,i*1.36,-.775]],0x92633e,6,0);
   }
   for(let i=-3;i<=3;i++){
    let c=i%2?0xd33d32:0xffdda1,x=i*.46;
    for(let j of [-1,1])g.joint([x,2.658,j*.492],0,.31*j,0,()=>g.box(0,0,0,.461,.092,1.072,c));
    g.box(x,2.377,-.972,.46,.278,.071,c);
    g.tri([x-.23,2.242,-1.007],[x+.23,2.242,-1.007],[x,2.041,-1.007],c);
    g.gem(x,2.077,-1.023,.048,.062,.045,brass,0,4);
    g.box(x,.485,-.77,.452,.914,.536,i%2?0x935836:0xa76130);
   }
   g.box(0,.952,-.77,3.279,.114,.749,0xc38445);
   g.box(0,.55,-1.057,.86,.594,.05,0x186862);
   g.box(0,.575,-1.093,.291,.291,.06,brass,0,.785);
   g.box(0,.582,-1.139,.173,.173,.07,0x267e77,0,.785);
   for(let i=0;i<3;i++){
    const x=(i-1)*.921;
    g.plate(x,1.078,-.782,.84,.153,.548,hide);
    for(let j=-1;j<=1;j++)g.gem(x+.212*j,1.215-.05*abs(j),-.813,.133,.152,.158,[0xff4834,0xffc651,0x46dead][i]);
   }
   g.piece('merchant',m=>hero(m,2,0,0,'hand',true));
  }else if(k==='crystal'){
   for(let j=-1;j<=1;j++){
    let a=[j*.31,-.25,0],b=[j*.56,1.12-abs(j)*.44,j*.18];
    g.log(a,b,.24,.22,0x2196a9,5);g.log(b,[b[0]*1.1,b[1]+.52,b[2]],.224,0,0x40fff7,5,2);
    g.gem(j*.323,.135,.146,.271,.243,.276,0x445b76,0,5);
   }
  }else{
   g.gem(0,.335,0,1,.875,.875,b===3?0xac6748:0x737b86);
   g.gem(.62,.175,.37,.44,.52,.565,0x91939b);
   for(let i=0;i<4;i++)g.gem(.912*sin(i*2),.092,.796*cos(i*2),.273,.19,.273,i%2?0x949398:0x70747d,0,4);
   if(k!=='rock')for(let j=0;j<6;j++){
    const u=sin(j*5),v=cos(j*5),h=.75-.175*cos(j*4),a=[.708*u,h,.664*v];
    g.log([.44*u,.46,.443*v],a,.193,.168,k==='ore'?0xaab2d1:0xc45628,5);
    g.log(a,[u*.817,h+.169,v*.759],.173,.114,k==='ore'?0xe2ecff:0xff964e,5,9);
   }
  }
 }
 function fiapo(g,t,flash){
  const c=flash?0xc13253:0x292240;
  g.shape([[-.1,.13,.12],[.242,.467,.413],[.585,.588,.515],[.935,.482,.439],[1.17,.212,.224],[1.21,0,0]],c,10);
  for(let j=0;j<7;j++){
   let a=j*TAU/7;
   const x=sin(a),z=cos(a);
   g.thread([[.388*x,.55,.37*z],[.44*x,.266,.42*z],[x*.363+.102*sin(t*3+j),-.183+.13*sin(t*5+j),z*.468+.142]],[.178,.161,.004],j%2?0x4d3459:c,5);
  }
  g.gem(0,.914,-.462,.114,.157,.095,0xffb733,2,4);
  for(let j of [-1,1]){
   g.joint([j*.228,.68,-.465],j*-.32,0,j*.43,()=>{
    g.ball(0,0,0,.204,.249,.067,0xbb9abc,7,7,4);
    g.ball(0,0,-.055,.137,.193,.032,0x181732,7,7,4);
    g.gem(0,.014,-.082,.07,.126,.044,0x65ffea,2,5);
   });
   g.thread([[j*.314,.902,0],[j*.533,1.164,-.011],[j*.545,1.355,-.055],[j*.467,1.536,-.123]],[.169,.11,.072,0],0xb3899c,6);
   g.gem(j*.514,1.253,-.028,.118,.056,.119,brass,9);
  }
 }
 function building(g,n,ghost=0,time=0){
  const {x,y,z,k,rot}=n;
  g.place(x,y,z,rot*PI/2);g.mode=ghost;
  const wood=0x995332,trim=0x503234,edge=0xd88746,stone=0x52647b,teal=0x168486;
  const sides=[-1,1];
  if(k==='floor'||k==='bridge'){
   for(let i=0;i<8;i++){
    g.box(0,-.117,(i-3.5)*.375,2.99,.236,.363,[wood,0xb97442,0xd49057,0xb97544][i%4]);
    for(const j of sides)g.box(j*1.22,.006,(i-3.5)*.375,.06,.015,.06,trim);
   }
   for(const j of sides){
    g.box(j*1.28,-.252,0,.178,.22,2.99,trim);
    for(const l of sides){
     const x=j*1.28,z=l*1.27;
     g.log([x,-2.6,z],[x,k==='floor'?-.22:.8,z],.17,.135,trim,7);
     if(k==='bridge'){
      g.log([x,.67,z],[x,.77,z],.16,.148,edge,7);
      g.log([x,.07,z],[x,.13,z],.166,.156,brass,7);
     }
    }
    if(k==='bridge'){
     for(let h of [.32,.68])g.thread([[j*1.28,h,-1.27],[j*1.28,h-.131,0],[j*1.28,h,1.27]],.043,0xedb66f,5);
    }
   }
  }else if(k==='wall'||k==='door'){
   for(const j of sides){
    g.box(j*1.39,1.395,0,.216,2.79,.25,trim);
    g.box(j*1.39,.22,0,.25,.38,.29,stone);
    g.box(0,1.42+1.231*j,0,2.94,.151,.277,trim);
    for(let h of [.45,2.48])g.box(j*1.39,h,0,.245,.089,.286,edge);
   }
   if(k==='wall'){
    for(let i=0;i<8;i++)g.box(0,.175+i*.35,0,2.68,.34,.165,i%2?wood:0xb86d39);
    for(const j of sides){
     g.box(0,1.404,j*.109,3.39,.159,.061,0x78412b,0,.735);
     for(let h of [.27,2.58])g.box(j*1.18,h,0,.074,.074,.318,brass,0,.785);
    }
   }else{
    for(const j of sides)for(let i=0;i<7;i++)g.box(j*.983,.179+.349*i,0,.736,.343,.168,i%2?wood:0xab643a);
    g.box(0,2.57,0,2.65,.413,.24,trim);
    for(const j of sides)g.box(j*.66,1.25,0,.135,2.54,.252,trim);
    g.box(0,2.571,0,.289,.289,.314,brass,0,.785);
    g.box(0,2.571,0,.169,.169,.332,teal,0,.785);
    g.joint([-.59,0,0],n.open?PI/2:0,0,0,()=>{
     for(let i=0;i<6;i++)g.box(.099+i*.198,1.18,0,.19,2.34,.17,i%2?teal:0x20686a);
     for(let h of [.43,1.97])g.box(.317,h,0,.633,.095,.23,trim);
     g.box(.884,1.14,0,.139,.278,.211,trim);
     for(const j of sides)g.gem(.885,1.14,.132*j,.083,.078,.08,brass);
    });
   }
  }else if(k==='roof'){
   for(const j of sides){
    g.tri([-1.52,2.76,j*1.51],[1.52,2.76,j*1.51],[0,3.79,j*1.51],wood);
    g.box(0,2.823,j*1.51,3.43,.179,.165,trim);
    for(let i=0;i<5;i++){
     const w=i*.37+.172;
     g.box(j*w,3.866-.605*w,0,.52,.15,3.555,[0xbe5433,0xaa422f,0xb54b39,0x993e2c,0x8a342b][i],0,-.51*j);
    }
    for(const l of sides)g.box(j*.91,3.302,l*1.755,2.29,.198,.116,trim,0,-.543*j);
    g.box(0,3.24,1.545*j,.35,.35,.065,teal,0,.785);
    g.box(0,3.24,1.59*j,.196,.196,.06,brass,0,.785);
   }
   g.log([0,3.95,-1.91],[0,3.95,1.91],.131,.131,0xe47742,8);
  }else if(k==='bench'){
   for(const i of sides)for(const j of sides){
    g.box(i*.743,.44,j*.38,.174,.91,.176,trim);
    g.box(i*.743,.09,j*.38,.197,.13,.19,stone);
   }
   for(let i=0;i<4;i++){
    g.box(0,.34,(i-1.5)*.232,1.53,.103,.221,wood);
    g.box(0,1,(i-1.5)*.281,1.92,.187,.27,i%2?0xc97841:edge);
   }
   for(const j of sides)g.box(0,.884,j*.502,1.814,.156,.088,trim);
   g.plate(.43,1.16,.11,.66,.18,.61,stone);
   for(let i=0;i<3;i++)g.box(-.5,.444+i*.102,0,.53,.088,.51,[teal,0xb65134,brass][i]);
   g.box(-.427,1.104,0,.689,.026,.73,0xffd897);
   for(const j of sides)g.log([-.427,1.134,j*.378],[-.427,1.134,j*.378+.036],.094,.094,brass,7);
   g.log([.19,1.179,-.426],[.777,1.179,-.352],.036,.031,trim,6);
   g.box(.695,1.198,-.362,.135,.185,.329,stone);
   for(const j of sides)g.box(j*.83,.99,0,.103,.22,1.131,0x3d465d);
  }else if(k==='chest'){
   for(let i=0;i<4;i++)g.box(0,.092+i*.16,0,1.36,.155,.907,i%2?wood:0xb86337);
   g.box(0,.61,0,1.41,.091,.957,trim);
   for(let i=0;i<7;i++){
    const a=(i-3)*.428;
    g.joint([0,.601+.387*cos(a),.405*sin(a)],0,a,0,()=>g.box(0,0,0,1.37,.141,.189,i%2?wood:edge));
   }
   for(const j of sides){
    g.box(j*.522,.34,0,.131,.59,.966,trim);
    g.log([j*.455,.61,0],[j*.585,.61,0],.484,.484,0x343844,12);
    g.log([j*.643,.602,0],[j*.682,.602,0],.409,.409,wood,12);
    for(let h of [.126,.549,.82])g.box(j*.52,h,0,.065,.065,h>.7?.91:1,brass,0,.785);
   }
   g.plate(0,.563,0,.253,.298,1.088,brass);
   g.box(0,.56,0,.081,.109,1.106,trim);
  }else if(k==='fire'){
   for(let i=0;i<11;i++)g.gem(.625*sin(i*.571),.08,.607*cos(i*.571),.233,.143+.052*cos(i*7),.22,i%2?stone:0x826b63);
   for(let i=0;i<5;i++){
    let u=sin(i*TAU/5),v=cos(i*TAU/5);
    g.log([u*.577,.18,v*.577],[-u*.19,.415,-v*.19],.121,.104,0x65312b);
    g.log([u*.579,.18,v*.579],[u*.59,.175,v*.59],.086,.086,edge);
   }
   flames(g,time,1.158,.219);
   for(let i=0;i<8;i++){
    const j=(time*.82+i*.381)%1;
    g.gem(.22*sin(7*i+j*4),.62+j*.99,.221*cos(i*4+j*5),.017,.041,.017,i%2?0xffb725:0xff6633,2,3);
   }
  }else if(k==='gate'){
   for(const j of sides)for(let i=0;i<4;i++){
    const x=j*1.245,h=.362+i*.763;
    g.box(x,h,0,.622,.735,.644,i%2?stone:0x394458);
    g.box(x,h-.273,0,.653,.076,.665,0x223343);
    g.box(x,h,0,.302,.302,.654,trim,0,.785);
    g.box(x,h,0,.185,.185,.675,0x71ffea,2,.785);
    if(i===0||i===3)g.box(x,h+.22,0,.722,.114,.72,brass);
   }
   for(let i=-2;i<=2;i++)g.box(i*.6,3.483-.112*i*i,0,.661,.504,.74,0x3f455c,0,-i*.24);
   g.gem(0,3.512,0,.32,.66,.533,0x70fff6,2);
   for(let i=0;i<26;i++){
    const a=i*TAU/26,b=(i+1)*TAU/26;
    g.log([.932*sin(a),1.58+1.48*cos(a),0],[.932*sin(b),1.58+1.48*cos(b),0],.045,.045,0x52ffe3,5,2);
    let u=a+time*.66;
    g.gem(.8*sin(u),1.58+1.35*cos(u),.17*sin(u*3),.023,.062,.027,i%3?0x69dddd:0xffc74e,2,3);
   }
   g.box(0,.088,0,2.8,.17,.74,stone);
  }else if(k==='beacon'){
   g.log([0,0,0],[0,5,0],1.08,.5,stone,8);
   for(let i=0;i<6;i++){
    const h=i*.937,r=1.09-.11*h;
    g.log([0,h,0],[0,h+.183,0],r+.06,r+.056,i%2?brass:0x304055,8);
   }
   for(let i=0;i<8;i++){
    const u=sin(i*PI/4),v=cos(i*PI/4);
    g.log([1.088*u,0,1.088*v],[.524*u,4.744,.524*v],.107,.05,0x224158,5);
    g.log([.875*u,4.96,.875*v],[1.021*u,5.72,1.021*v],.153,.008,brass,5);
   }
   g.log([0,4.71,0],[0,5.063,0],.631,1.108,teal,8);
   g.gem(0,6.073+.108*sin(time*2),0,.771,1.115,.77,0xffc952,2);
   if(!n.icon&&!ghost)g.log([0,5,0],[0,95,0],.104,.06,0xffee9a,5,2);
  }
  g.mode=0;
 }
 return {Mesh,node,fiapo,hero,tree,building,implement,coats,tint,blend,add,mul,unit,cross};
})();
if(typeof module!=='undefined')module.exports=Art;
