'use strict';
const GPU=(()=>{
const vs=`
precision highp float;
attribute vec3 pos,normal,color;
attribute float mat;
uniform vec3 eye,right,up,look,sun,center;
uniform vec2 focal;
uniform float time,pass,rain;
varying vec3 P,N,C,S;
varying float M;
void main(){
 P=pos; C=color; N=normal; M=mat;
 if(mat>23.5)P+=(right*normal.x+up*normal.y)*normal.z;
 if(mat==3.||mat==10.||mat==11.){
  float wave=sin(P.x*.33+time*1.23+P.z*.27)*.073+sin(P.z*1.37+time*3.11+P.y)*.016;
  if(mat==11.)wave+=.031*sin(P.z*4.7+time*6.43+P.x*1.72);
  float strength=mat==11.?1.28:(mat==10.?.72:.53);
  P.x+=wave*strength*(1.+rain*.85);
  P.z+=.37*wave*strength;
 }
 if(mat==1.||mat==4.||mat==13.){
  float openSea=smoothstep(2.4,22.,color.r);
  float swell=.37*sin(P.x*.28+P.z*.17+time*1.43)+.18*sin(P.z*.59-P.x*.18+time*1.94);
  float coast=smoothstep(.05,.49,color.r)*(1.-smoothstep(.59,2.6,color.r));
  float roll=sin(color.r*6.8+time*1.69+.53*sin(P.x*.38+P.z*.49));
  P.y+=coast*(.032+.061*roll)+smoothstep(.0,.81,color.r)*(.044*sin(P.x*.72+time)*cos(P.z*.82+time)+swell*openSea*(1.+rain*.68));
 }
 if(mat==22.){
  float flow=sin(P.y*.76+P.z*.6+time*1.16);
  P.x+=.119*flow+.046*sin(P.z*.5-time);
  P.z+=.061*flow;
 }
 vec3 delta=P-eye;
 vec3 axis=normalize(cross(vec3(0,1,0),sun));
 vec3 q=P-center;
 S=vec3(dot(q,axis),dot(q,cross(sun,axis)),-dot(q,sun)*.45)/23.;
 float d=dot(delta,look);
 gl_Position=pass==1.?vec4(S,1.):vec4(dot(delta,right)*focal.x,dot(delta,up)*focal.y,d*1.00031-.085,d);
}`;
const air=`// Comprime só as altas luzes, preservando os tons médios.
vec3 expose(vec3 c){
 vec3 hot=max(vec3(0.),c-.745);
 return c-hot+hot/(1.+hot*3.94);
}
float rand2(vec2 p){
 vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
// Integra a luz na névoa entre a câmera e o primeiro objeto. A copa das
// árvores, os edifícios e o relevo interrompem os feixes no mapa de sombras.
vec3 scattering(vec3 dir,float ds){
 float forward=pow(clamp(dot(dir,sun),0.,1.),5.);
 float path=min(ds,21.);
 vec3 axis=normalize(cross(vec3(0.,1.,0.),sun)),other=cross(sun,axis);
 vec3 v=eye-center;
 vec3 first=vec3(dot(v,axis),dot(v,other),-.45*dot(v,sun))/23.;
 vec3 delta=vec3(dot(dir,axis),dot(dir,other),-.45*dot(dir,sun))*path/23.;
 float jitter=.24+.52*rand2(gl_FragCoord.xy);
 float air=0.;
 for(int i=0;i<11;i++){
  if(float(i)>=shafts)break;
  float t=(float(i)+jitter)/shafts;
  vec3 q=first+t*delta;
  if(max(abs(q.x),abs(q.y))>.985)continue;
  vec2 ref=texture2D(shade,q.xy*.5+.5).rg;
  float open=step(q.z*.5+.499,ref.x+ref.y/255.);
  float mist=1.-smoothstep(1.,10.,v.y+dir.y*path*t);
  air+=open*(.32+.68*mist);
 }
 float scatter=(.012+.164*forward)*(1.-.79*rain)*min(1.13,path*.116)*air/shafts*(.64+.36*phase);
 return scatter*mix(vec3(.44,.68,1.),mix(vec3(1.,.901,.575),vec3(1.,.624,.251),dusk),phase);
}
`;
const fs=`
precision highp float;
varying vec3 P,N,C,S;
varying float M;
uniform vec3 eye,sun,light,horizon,veil,diveInfo,look;
uniform float pass,time,dist,day,dusk,phase,rain,lit,shafts;
uniform vec3 center;
uniform sampler2D shade;
uniform sampler2D mirrorMap;
uniform vec2 viewSize;
uniform vec3 right;
uniform vec4 fires[4];
${air}
float fieldNoise(vec2 p){
 vec2 i=floor(p),r=fract(p);r=r*r*(3.-2.*r);
 return mix(mix(rand2(i),rand2(i+vec2(1.,0.)),r.x),mix(rand2(i+vec2(0.,1.)),rand2(i+1.),r.x),r.y);
}
float shadow(vec2 p){
 vec2 c=texture2D(shade,p).rg;
 return step(S.z*.5+.497,c.x+c.y/255.);
}
// Células deformadas pela ondulação. A borda estreita e o halo perdem
// contraste e alargam separadamente quando o leito se afasta da superfície.
vec2 caustics(vec2 uv,float depth){
 vec2 x=uv*.94;
 x+=.26*vec2(sin(x.y*1.9+time*.82),cos(x.x*1.52-time*.71));
 vec2 cell=floor(x),p=fract(x);
 float a=8.,b=8.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  vec2 g=vec2(float(i),float(j));
  float h=6.28*rand2(cell+g);
  vec2 d=g+.5+.34*vec2(cos(h+time*.74),sin(2.8*h-time*.53))-p;
  float m=dot(d,d);
  b=min(b,max(a,m));a=min(a,m);
 }
 float edge=(sqrt(b)-sqrt(a))*(1.+.23*sin(x.x*2.5+time));
 float width=.032+.049*smoothstep(2.,21.,depth);
 return vec2(1.-smoothstep(.0,width,edge),exp(-edge/(width*2.45)));
}
vec3 waves(vec2 x,float deep,float ds){
 vec2 longWave=cos(dot(x,vec2(.28,.17))+time*1.43)*vec2(.1036,.0629)
               +cos(dot(x,vec2(-.18,.59))+time*1.94)*vec2(-.0324,.1062);
 vec2 y=vec2(dot(x,vec2(.81,.58)),dot(x,vec2(-.58,.81)));
 float w=fieldNoise(y*1.29+vec2(.41,-.51)*time);
 vec2 ripple=vec2(sin(y.x*5.5+y.y*3.1+time*2.11+w*4.),cos(y.y*10.7-time*2.36+w*6.));
 vec2 grain=vec2(fieldNoise(x*5.14+time*.82),fieldNoise(x.yx*6.31-time))-.5;
 vec2 slope=longWave*(.33+.71*deep)+(.044*ripple+.101*grain)*(1.-.87*smoothstep(6.,58.,ds));
 return normalize(vec3(-slope.x*(1.+rain*.43),1.,-slope.y*(1.+rain*.43)));
}
vec3 skyTint(vec3 dir){
 float h=clamp(dir.y,0.,1.);
 vec3 zen=mix(vec3(.022,.038,.124),vec3(.046,.394,.772),day);
 vec3 sky=mix(horizon,zen,smoothstep(.0,.96,sqrt(h)));
 vec2 uv=dir.xz/(.17+h)+eye.xz*.0014;
 float cloud=.64*fieldNoise(uv*2.4+time*.004)+.36*fieldNoise(uv*5.2+time*.006);
 return mix(sky,vec3(.97,.91,.84)*(.27+.73*day),smoothstep(.54,.79,cloud)*.72);
}
vec3 surfaceView(vec3 dir,vec2 shift){
 vec3 sky=skyTint(dir);
 if(viewSize.x<1.)return sky;
 vec2 uv=gl_FragCoord.xy/viewSize+shift;
 float mask=smoothstep(0.,.054,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
 return mix(sky,texture2D(mirrorMap,clamp(uv,.001,.999)).rgb,mask);
}

void main(){
 if(pass>1.5&&P.y<-.035)discard;
 if(pass==1.){
  // As folhas formam pequenas clareiras na projeção da luz. A máscara é
  // ancorada no mundo e todas as camadas da copa compartilham as frestas.
  if(M>9.5&&M<11.5){
   vec3 U=normalize(cross(vec3(0.,1.,0.),sun)),V=cross(sun,U);
   vec2 canopy=vec2(dot(P,U),dot(P,V));
   float holes=fieldNoise(canopy*1.19+vec2(.012,.003)*time);
   if(holes*.77+fieldNoise(canopy*3.95)*.23>.658)discard;
  }
  float d=gl_FragCoord.z*255.;
  gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);return;
 }
 vec3 v=eye-P;
 float ds=length(v);
 if(M>23.5){
  float a=max(0.,1.-dot(N.xy,N.xy));
  vec3 tint=C*a*a*a;
  if(M>24.5){
   vec2 q=N.xy*vec2(3.4,2.1)-vec2(1.7,5.1)*time;
   float heat=fieldNoise(q)+.48*fieldNoise(2.81*q+time*.82);
   float flame=smoothstep(.29,.88,a*(heat+.19));
   tint=C*flame*vec3(1.,.88,.58)+vec3(1.,.64,.14)*.19*flame*flame;
  }
  gl_FragColor=vec4(tint*(1.-smoothstep(.48,1.,ds/dist)),0.);return;
 }
 vec3 n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 float sh=1.;
 float material=floor(M+.5);
 if(lit>.5&&max(abs(S.x),abs(S.y))<.99){
  vec2 a=S.xy*.5+.5,b=vec2(.00048,0.);
  sh=.25*(shadow(a-b-b.yx)+shadow(a-b+b.yx)+shadow(a+b-b.yx)+shadow(a+b+b.yx));
 }
 sh=mix(sh,1.,smoothstep(.77,.99,max(abs(S.x),abs(S.y))));
 vec3 base=C;
 bool water=material==1.||material==4.||material==13.;
 float alpha=1.;
 float shine=0.;
 vec3 submerged=vec3(0.);
 if(water){
  float depth=max(0.,C.r),deep=smoothstep(2.4,22.,depth);
  vec3 view=v/max(.001,ds),wn=waves(P.xz,deep,ds);
  vec2 flow=vec2(P.x*1.82,P.z*3.36);
  float w=fieldNoise(flow+vec2(.24,-.48)*time);
  float r=fieldNoise(flow*2.9+vec2(-.36,-1.57)*time+w);
  float shimmer=sin(P.z*14.+w*8.+time*2.+r*1.1);
  float f=.036+.91*pow(1.-clamp(abs(dot(view,wn)),0.,1.),4.);
  vec3 ray=reflect(-view,wn);
  vec2 slope=vec2(dot(wn.xz,right.xz),dot(wn.xz,look.xz));
  vec2 ripple=slope*vec2(.061,.135)*(.94-.67*smoothstep(11.,85.,ds));
  vec3 mirror=surfaceView(ray,ripple+vec2(.0,.011*P.y));
  // O céu refletido já traz iluminação. Não some de novo a luz do solo
  // e os feixes da atmosfera, sobretudo perto do horizonte.
  float offshore=smoothstep(6.,39.,ds);
  float shelf=smoothstep(.2,5.8,depth+.15*(w-.5));
  vec3 lagoon=mix(vec3(.108,.707,.632),vec3(.017,.407,.491),shelf);
  vec3 sea=mix(lagoon,vec3(.018,.133,.285),smoothstep(3.,17.,depth));
  sea=mix(sea,vec3(.017,.206,.346),offshore*(.67-.55*deep));
  sea*=mix(vec3(.21,.315,.534),vec3(.97,1.,1.),day)*(1.-.27*rain)*(.75+.25*sh);
  base=mix(sea,mirror*vec3(.72,.82,.91),(.046+.43*f)*(1.-.33*offshore));
  float alignment=clamp(dot(ray,sun),0.,1.);
  shine=(.85*pow(alignment,1024.)+.116*pow(alignment,138.))*(1.-rain*.89)*(.25+day*.75);
  base+=vec3(1.,.9,.68)*shine;
  // Duas séries seguem o relevo da praia. A frente se rompe em trechos
  // e deixa uma faixa de bolhas no refluxo.
  float foam=0.;
  if(depth<2.6){
   float run=fieldNoise(P.xz*.21+time*vec2(.042,-.031));
   float swell=fieldNoise(P.zx*.39+time*vec2(.085,.04));
   float sand=depth+.21*(run-.5)+.092*(w-.5)+.017*shimmer;
   float swash=.071+.055*sin(time*1.48+run*4.)+.02*sin(time*2.32+P.z);
   float edge=1.-smoothstep(.006,.063,abs(sand-swash));
   float front=sand*6.8+time*1.69+run*3.5+.67*sin(.43*time+P.z*.27);
   float breakA=smoothstep(.72,.987,sin(front)+.32*(r-.47))*smoothstep(.08,.64,swell);
   float breakB=smoothstep(.8,.996,cos(sand*4.68+time*1.13-swell*3.2)+.29*(r-.4))*smoothstep(.3,.73,run);
   float lace=smoothstep(.59,.83,.49*w+.51*r);
   float undertow=.43*lace*(.62+.38*sin(front-1.18))+.26*(1.-smoothstep(.03,.23,sand))*r;
   foam=max(edge*(.52+.46*r),max(breakA,.86*breakB)*(.45+.55*r)+undertow);
   foam*=1.-smoothstep(.41,1.62+.76*run,depth);
  }else if(deep>.0){
   foam=deep*smoothstep(.29,.556,P.y)*smoothstep(.39,.76,r);
  }
  foam=clamp(foam*(1.-smoothstep(34.,88.,ds)),0.,1.);
  base=mix(base,vec3(.82,.94,.914)*(.26+.74*day)*(.59+.41*sh),foam);
  float clear=(.67-.45*f)*(1.-smoothstep(.04,4.45,depth))*(1.-smoothstep(2.,15.,ds));
  alpha=1.-clear*(1.-foam)*(1.-shine);
  if(diveInfo.x<=0.){
   float haze=smoothstep(.38,1.,ds/dist);
   vec3 mist=mix(vec3(.028,.089,.183),vec3(.095,.308,.454),day);
   base=mix(base,mix(mist,horizon,.27+.32*rain),haze*.76);
   gl_FragColor=vec4(expose(base),alpha);return;
  }
  n=wn;
  if(diveInfo.x>0.){
   // Janela de Snell. No ângulo rasante a superfície reflete a água escura.
   vec3 upRay=-view;
   float cosine=clamp(dot(upRay,wn),0.,1.);
   float windowMask=smoothstep(.63,.702,cosine);
   vec3 airRay=refract(upRay,-wn,1.333);
   float sunDot=max(0.,dot(upRay,normalize(mix(sun,vec3(0.,1.,0.),.27)+.38*vec3(wn.x,0.,wn.z))));
   vec3 inside=mix(vec3(.012,.147,.212),vec3(.043,.48,.54),.22+.64*w);
   vec3 outside=surfaceView(airRay,ripple*1.4);
   submerged=mix(inside*(.2+.8*day),outside*vec3(.71,1.,1.03),windowMask);
   submerged+=vec3(.56,.86,.97)*(.51*pow(sunDot,22.)+1.25*pow(sunDot,288.))*(1.-.87*rain)*(.21+.79*day);
   submerged+=vec3(.28,.71,.76)*smoothstep(.94,1.,shimmer)*.22*(.2+.8*day);
   alpha=1.;
  }
 }
 if(material!=2.){
  float cover=fieldNoise(P.xz*.038+time*vec2(.0025,.0014));
  sh*=1.-.258*smoothstep(.46,.77,cover);
 }
 vec3 ambient=mix(vec3(.19,.258,.492),vec3(.531,.642,.764),day)*(.865+n.y*.119);
 vec3 rgb=base*(ambient+light*(.09+max(0.,dot(n,sun))*.683)*sh);
 if(material==2.)rgb=C*1.16;
 if(material==7.||material==9.){
  vec3 view=normalize(v);
  float edge=pow(1.-max(0.,dot(n,view)),3.);
  rgb+=vec3(.92,.65,.35)*edge*(.11+.17*day)+base*vec3(.093,.056,.032)*day;
  if(material==9.)rgb+=vec3(.93,.89,.79)*pow(max(0.,dot(n,normalize(view+sun))),23.)*.51;
 }

 if((material==8.||material==14.||material>=16.)&&ds<36.){
  vec2 uv=P.xz+P.y*vec2(.312,.402);
  if(material==14.&&abs(n.y)<.78)uv=vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y);
  float l=fieldNoise(uv*2.06),m=fieldNoise(uv*7.03+l),grain=fieldNoise(uv*29.+.7*m);
  float tufts=fieldNoise(uv*vec2(33.,11.)+l*2.6);
  float w=smoothstep(.32,.65,m*.673+l*.327);
  float blendDist=1.-smoothstep(9.,36.,ds);
  vec3 field=mix(vec3(.68,.728,.69),vec3(1.085,1.041,.962),w);
  // Húmus, musgo, granito, areia e turfa. Escalas em metros, sem costura entre regiões.
  if(material==17.||material==20.){
   float moss=fieldNoise(uv*.82+vec2(m*.35,grain*.18));
   vec3 under=mix(vec3(.813,.643,.528),vec3(.987,1.113,.904),smoothstep(.31,.63,moss));
   field*=under;
   float leaf=smoothstep(.715,.802,tufts*.61+m*.39)*(1.-smoothstep(.49,.72,moss));
   field=mix(field,material==17.?vec3(1.96,1.11,.536):vec3(.52,.773,.65),leaf);
  }else if(material==18.||material==21.){
   float fault=abs(fieldNoise(uv*1.22+.131*m)-.372);
   field*=.658+.37*smoothstep(.0,.059,fault)+.22*smoothstep(.64,.8,grain);
  }else if(material==19.){
   float dune=sin(uv.x*11.+uv.y*19.+4.*l);
   field=vec3(.876+.079*dune+.211*m);
  }else if(material==16.)field*=vec3(.974,.987,.921)+.123*smoothstep(.5,.9,l);
  if(material==14.)field=mix(vec3(.763,.711,.662),vec3(1.19,1.099,1.047),m);
  rgb*=mix(vec3(1.),field*(.827+grain*.214+tufts*.097),blendDist*.821);
  rgb+=vec3(.12,.11,.073)*smoothstep(.79,.88,tufts*.43+grain*.57)*blendDist;
  rgb*=1.-rain*.24;
  rgb+=horizon*.157*rain*smoothstep(.486,.93,l*m*1.54)*pow(1.-abs(dot(n,normalize(v))),2.);
 }
 if(material==10.||material==11.||material==3.){
  float leaf=fieldNoise((P.xz+P.yy*.63)*7.93);
  rgb*=.854+.266*leaf;
  rgb+=base*vec3(1.12,.83,.46)*pow(max(0.,dot(-normalize(v),sun)),4.)*.34*day;
  rgb+=vec3(.068,.072,.031)*smoothstep(.61,.81,leaf)*day;
 }
 if(material==12.&&ds<19.){
  vec2 u=abs(n.y)>.71?P.xz*vec2(3.,56.):vec2(P.x+P.z,P.y)*vec2(34.,2.2);
  float fibre=fieldNoise(u+fieldNoise(u*.18)*1.56);
  rgb*=.78+.379*fibre+.088*fieldNoise(u*2.);
 }
 if(material==15.&&ds<27.){
  vec2 uv=P.xz+P.y*vec2(.376,.734);
  float grain=fieldNoise(uv*21.),crack=fieldNoise(uv*4.+grain*.57);
  rgb*=.677+.37*crack+.254*grain;
  rgb*=.82+.18*smoothstep(.012,.054,abs(crack-.387));
 }
 if(material==5.||material==6.){
  if(mod(gl_FragCoord.x+gl_FragCoord.y,5.)<1.1)discard;
  rgb=mix(base,material==5.?vec3(.17,1.,.71):vec3(1.,.16,.13),.77);
 }
 for(int i=0;i<4;i++){
  vec4 l=fires[i];vec3 d=l.xyz-P;
  if(material!=2.)rgb+=(l.w>0.?vec3(1.,.47,.112):vec3(.119,.57,.934))*(base+.14)*abs(l.w)/(3.8+dot(d,d)*1.42);
 }
 float farFog=smoothstep(.49,1.,ds/dist);
 float low=1.-smoothstep(-2.,7.,P.y-center.y);
 float band=fieldNoise(P.xz*.051+vec2(.005,-.003)*time);
 float mist=smoothstep(3.,min(51.,dist*.68),ds)*(.108+.16*rain+low*(.075+band*.189));
 float beam=pow(max(0.,dot(-v/max(ds,.01),sun)),5.)*(1.-rain);
 vec3 airColor=mix(veil,vec3(1.,.84,.55),beam*.59*day);
 airColor=mix(airColor,horizon,farFog);
 float fog=min(1.,mix(farFog,mist+farFog,1.-farFog)*(1.+.36*rain));
 if(material!=2.)rgb=mix(rgb,vec3(dot(rgb,vec3(.299,.587,.114))),-.061);
 rgb=rgb*(1.048-.147*rain)+vec3(.008,.014,.021);
 rgb=mix(rgb,airColor,fog);
 if(shafts>.5&&lit>.5&&ds>.62&&material!=2.)rgb+=scattering(-v/ds,ds)*(1.-.68*fog);
 float bedDepth=max(0.,-P.y);
 float sunlit=(.067+.933*day)*(1.-.93*min(1.,diveInfo.z))*(1.-rain*.72);
 vec3 refracted=normalize(vec3(sun.x*.714,.56+.56*sun.y,sun.z*.714));
 if(!water&&material!=2.&&bedDepth>.04&&bedDepth<33.&&ds<51.&&pass==0.){
  vec2 uv=P.xz+refracted.xz*bedDepth/refracted.y;
  vec2 arcs=caustics(uv,bedDepth);
  float fade=smoothstep(.06,1.1,bedDepth)*(1.-smoothstep(2.,32.,bedDepth))*(1.-smoothstep(24.,51.,ds));
  float incident=max(.0,dot(n,refracted))*(.24+.76*sh);
  vec3 causticLight=(base+.25)*vec3(.83,1.08,1.03)*sunlit*incident*fade;
  rgb+=causticLight*(arcs.x*.52+arcs.y*.39)*(diveInfo.x>0.?1.:.26);
 }
 if(diveInfo.x>.0){
  float dim=smoothstep(3.,46.,diveInfo.x),cave=min(1.,diveInfo.z);
  float above=max(dot(-v/ds,refracted),0.);
  vec3 mistColor=mix(vec3(.027,.493,.567),vec3(.008,.041,.112),dim);
  mistColor*=.32+.68*sunlit;
  float warp=fieldNoise(P.xz*.91+time*.34);
  vec3 sunbeam=vec3(.42,.87,1.)*sunlit*(1.-smoothstep(6.,41.,diveInfo.x));
  if(water)rgb=submerged;
  else if(material!=2.){
   rgb*=mix(vec3(.86,1.,1.06),vec3(.13,.28,.46),dim)*(.25+.75*sunlit);
  }
  float cone=smoothstep(diveInfo.y>1.5?.64:.819,.992,dot(-v/ds,look));
  float lamp=diveInfo.y>0.?cone*smoothstep(.4,2.3,ds)*(diveInfo.y>1.5?2.6:1.84)/(1.+ds*ds*(diveInfo.y>1.5?.009:.024)):0.;
  if(!water&&material!=2.)rgb+=base*vec3(.87,.984,1.)*lamp*(.26+.74*max(0.,dot(n,v/ds)));
  rgb/=1.+max(vec3(0.),rgb-.78)*.86;
  if(diveInfo.z>1.5){
   mistColor=vec3(.126,.024,.052);
   if(material!=2.)rgb+=base*vec3(1.42,.284,.118)*(.34+.61*warp);
  }
  float falloff=ds*(mix(.030,.011,smoothstep(60.,190.,dist))+.021*dim+.014*cave);
  vec3 transmission=exp(-falloff*vec3(1.57,1.08,.99));
  rgb=mix(mistColor,rgb,transmission*(1.-smoothstep(.72,1.,ds/dist)));
  // Amostras ao longo do raio, projetadas na superfície na direção do sol.
  if(diveInfo.x<41.&&shafts>.5){
   float rays=0.;
   for(int i=0;i<5;i++){
    vec3 probe=eye-v/ds*min(ds,22.)*(float(i)+.5)*.2;
    vec2 uv=probe.xz-probe.y*refracted.xz/refracted.y;
    float broad=fieldNoise(uv*.227+vec2(time*.038,-.031*time));
    float thin=fieldNoise(uv*.89-time*.071);
    rays+=smoothstep(.496,.821,.74*broad+.26*thin)*(.35+.65*thin);
   }
   rgb+=sunbeam*(.036+.116*above*above)*rays*smoothstep(0.,12.,ds);
  }
  rgb+=sunbeam*.142*pow(above,6.)*smoothstep(0.,8.,ds);
  rgb+=vec3(.047,.122,.154)*lamp*(1.-transmission.b);
 }else if(diveInfo.y>.0&&material!=2.){
  rgb+=base*smoothstep(.824,.998,dot(-v/ds,look))/(1.+ds*ds*.029);
 }
 gl_FragColor=vec4(mix(rgb,expose(rgb),day),alpha);
}`;
const skyV=`attribute vec2 v;varying vec2 uv;void main(){uv=v;gl_Position=vec4(v,.99999,1.);}`;
const skyF=`precision highp float;
varying vec2 uv;
uniform vec3 sun,up,right,look,horizon,diveInfo;
uniform vec2 focal;
uniform float time,day,dusk,rain;
uniform vec3 eye,center;
uniform sampler2D shade;
uniform float shafts,lit,phase;
${air}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(rand2(i),rand2(i+vec2(1,0)),u.x),mix(rand2(i+vec2(0,1)),rand2(i+1.),u.x),u.y);
}
// Duas camadas de vapor, com a espessura estimada no sentido da luz.
float cloud(vec2 q){
 vec2 w=q+noise(.7*q)*.66;
 return .51*noise(w)+.263*noise(w*2.21)+.142*noise(w*4.81)+.061*noise(w*10.6)+.024*noise(w*24.);
}
void main(){
 vec3 ray=normalize(look+up*uv.y/focal.y+right*uv.x/focal.x);
 if(diveInfo.x>0.){
  float dim=smoothstep(3.,46.,diveInfo.x);
  vec3 sea=mix(vec3(.027,.493,.567),vec3(.008,.041,.112),dim);
  gl_FragColor=vec4(sea*(.32+.68*(.12+.88*day)*(1.-.89*min(1.,diveInfo.z))),1.);return;
 }
 float h=max(.001,ray.y),s=clamp(dot(ray,sun),0.,1.);
 vec3 zen=mix(vec3(.022,.038,.124),vec3(.046,.394,.772),day);
 zen=mix(zen,vec3(.205,.151,.432),dusk*.77);
 vec3 col=mix(horizon,zen,smoothstep(0.,.92,pow(h,.686)));
 vec2 p=ray.xz/(h+.143);
 vec3 warm=mix(vec3(1.,.855,.53),vec3(1.,.463,.195),dusk);
 vec3 glow=mix(vec3(.39,.653,1.),warm,phase);
 float disc=1.-smoothstep(.060,.063,length(ray-sun));
 vec2 star=ray.xz/(1.+h)*204.;
 float seed=rand2(floor(star));
 float dotStar=1.-smoothstep(.006,.154,length(fract(star)-.5));
 col+=step(.983,seed)*dotStar*(1.-day)*smoothstep(.035,.43,h)*(.7+.27*sin(813.*seed+time*1.76));
 col+=glow*(.128*pow(s,9.)+.236*pow(s,65.)+.41*pow(s,360.))*(1.-rain)*(.53+.47*phase);
 float maria=noise(ray.xz*61.+ray.y*33.);
 vec3 disk=mix(vec3(.73,.855,1.)*(.78+.36*maria),vec3(1.,1.,.873),phase);
 col=mix(col,disk,disc);
 vec2 wind=vec2(-.0035,.0012)*time;
 vec2 q=p*1.68+wind+eye.xz*.0024;
 float c=cloud(q)+rain*.208;
 float veil=smoothstep(.49,.79,noise(p*vec2(1.46,6.)+wind*1.62)+.17*noise(p*14.));
 col+=vec3(.125,.105,.101)*veil*day*smoothstep(.04,.46,h)*(1.-rain);
 if(c>.46&&h>.012){
  float litEdge=clamp(.42+(c-cloud(q+sun.xz*.257+vec2(-.042,.045))-rain*.208)*3.7,0.,1.);
  float alpha=smoothstep(.46,.603,c)*smoothstep(.012,.173,h);
  vec3 shadeColor=mix(vec3(.102,.138,.264),mix(vec3(.567,.719,.866),vec3(.568,.335,.539),dusk),day);
  vec3 bright=mix(vec3(.267,.316,.495),mix(vec3(1.,.994,.946),vec3(1.,.705,.536),dusk),day);
  vec3 vapor=mix(shadeColor,bright,clamp(.12+.79*litEdge+(.68-c)*.95,0.,1.));
  vapor+=glow*(.225*pow(s,11.)+.15*dusk)*(1.-smoothstep(.516,.69,c))*(1.-rain);
  col=mix(col,vapor,alpha*(.905-.63*pow(s,511.)));
 }
 col=mix(col,vec3(.32,.413,.53)*(.4+.6*day),rain*.66);
 if(shafts>.5&&lit>.5&&s>.46)col+=scattering(ray,21.)*.39;
 gl_FragColor=vec4(mix(col,expose(col),day*(1.-disc)),1.);
}
`;
function create(canvas){
 let gl;try{gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false})}catch{gl=null}
 if(!gl)return Soft3D(canvas);
 const {ARRAY_BUFFER:AB,FRAMEBUFFER:FB,TEXTURE_2D:T}=gl;
 function program(v,f,attrs){
  let p=gl.createProgram();
  [v,f].forEach((code,i)=>{
   let sh=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(sh,code);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(p,sh);
  });
  attrs.forEach((k,i)=>gl.bindAttribLocation(p,i,k));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  let u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   let a=gl.getActiveUniform(p,i);u[a.name.split('[')[0]]=gl.getUniformLocation(p,a.name);
  }
  return {p,u};
 }
 let land=program(vs,fs,['pos','normal','color','mat']),sky=program(skyV,skyF,['v']);
 function bind(prog,env){
  gl.useProgram(prog.p);
  for(let k in prog.u){
   let l=prog.u[k],v=env[k];
   if(k==='shade')gl.uniform1i(l,0);
   else if(k==='mirrorMap')gl.uniform1i(l,1);
   else if(k==='fires')gl.uniform4fv(l,v);
   else if(typeof v==='number')gl.uniform1f(l,v);
   else if(v.length===2)gl.uniform2fv(l,v);
   else gl.uniform3fv(l,v);
  }
 }
 const F=gl.createFramebuffer(),tex=gl.createTexture(),depth=gl.createRenderbuffer();
 gl.bindTexture(T,tex);gl.texImage2D(T,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T,p,gl.NEAREST);
 for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,p,gl.CLAMP_TO_EDGE);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);
 gl.bindFramebuffer(FB,F);gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,T,tex,0);
 gl.framebufferRenderbuffer(FB,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 const okay=gl.checkFramebufferStatus(FB)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(FB,null);
 // Vista auxiliar sem água. Reutiliza a mesma textura nos dois lados da superfície.
 const seaF=gl.createFramebuffer(),seaTex=gl.createTexture(),seaDepth=gl.createRenderbuffer();
 const neutral=gl.createTexture();
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(T,neutral);
 gl.texImage2D(T,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
 gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.activeTexture(gl.TEXTURE0);
 let side=0,complete=false;
 function sizeMirror(width){
  if(side===width)return;
  side=width;gl.bindTexture(T,seaTex);
  gl.texImage2D(T,0,gl.RGBA,width,width,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const m of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T,m,gl.LINEAR);
  for(const m of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,m,gl.CLAMP_TO_EDGE);
  gl.bindRenderbuffer(gl.RENDERBUFFER,seaDepth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,width);
  gl.bindFramebuffer(FB,seaF);gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,T,seaTex,0);
  gl.framebufferRenderbuffer(FB,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,seaDepth);
  complete=gl.checkFramebufferStatus(FB)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(FB,null);
 }
 function upload(a,reuse){
  let b=reuse||{v:gl.createBuffer()};
  b.n=a.length/10;gl.bindBuffer(AB,b.v);gl.bufferData(AB,a instanceof Float32Array?a:new Float32Array(a),reuse?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return b;
 }
 function dispose(b){if(b.water)gl.deleteBuffer(b.water.v);gl.deleteBuffer(b.v)}
 let bg=upload([-1,-1,3,-1,-1,3]),moving=upload([]),hands=upload([]),auras=upload([]);
 function draw(b){
  gl.bindBuffer(AB,b.v);
  for(let i=0;i<4;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12);
  }
  gl.drawArrays(gl.TRIANGLES,0,b.n);
 }
 function glow(a){
  if(!a.length)return;
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
  draw(upload(a,auras));
  gl.depthMask(true);gl.disable(gl.BLEND);
 }
 function backdrop(env){
  gl.disable(gl.DEPTH_TEST);bind(sky,env);gl.bindBuffer(AB,bg.v);
  for(let i=1;i<4;i++)gl.disableVertexAttribArray(i);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);bind(land,env);
 }
 function render(env,buffers,avatars,tool,effects=[],handEffects=[]){
  upload(avatars,moving);
  env.viewSize=[0,0];
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(T,neutral);gl.activeTexture(gl.TEXTURE0);
  env.pass=0;env.lit=env.lit&&okay?1:0;
  gl.enable(gl.DEPTH_TEST);
  if(env.lit){
   gl.bindTexture(T,null);gl.bindFramebuffer(FB,F);gl.viewport(0,0,1024,1024);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   env.pass=1;bind(land,env);
   for(let b of buffers)if(b.near)draw(b);
   draw(moving);gl.bindFramebuffer(FB,null);gl.bindTexture(T,tex);env.pass=0;
  }
  const below=env.diveInfo[0]>0;
  if(env.mirror&&(!below||env.look[1]>-.56&&env.diveInfo[0]<40)&&buffers.some(b=>b.show&&b.water&&b.reflect)){
   gl.activeTexture(gl.TEXTURE1);sizeMirror(env.mirror);gl.bindTexture(T,neutral);gl.activeTexture(gl.TEXTURE0);
   if(complete){
    gl.bindFramebuffer(FB,seaF);gl.viewport(0,0,side,side);gl.clear(gl.DEPTH_BUFFER_BIT);
    const flip=([x,y,z])=>[x,below?y:-y,z];
    const other={...env,eye:flip(env.eye),look:flip(env.look),up:flip(env.up),pass:2,diveInfo:[0,0,0],lit:0,shafts:0};
    backdrop(other);
    for(const b of buffers)if(b.show&&b.reflect&&b.above)draw(b);
    draw(moving);
    gl.bindFramebuffer(FB,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(T,seaTex);gl.activeTexture(gl.TEXTURE0);
    env.viewSize=[canvas.width,canvas.height];
   }
  }
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.DEPTH_BUFFER_BIT);
  backdrop(env);
  for(let b of buffers)if(b.show)draw(b);
  draw(moving);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  for(const b of buffers)if(b.show&&b.water)draw(b.water);
  gl.disable(gl.BLEND);glow(effects);
  if(tool.length){gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(land.u.lit,0);draw(upload(tool,hands));glow(handEffects)}
 }
 return {render,upload,dispose};
}
return {create,vs,fs,skyV,skyF};
})();
if(typeof module!=='undefined')module.exports=GPU;
