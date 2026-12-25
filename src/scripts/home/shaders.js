// GLSL lives in strings because the CSP in public/_headers allows no inline scripts.
export const heroFrag = `precision highp float;
uniform vec2 uRes; uniform float uDpr,uTime; uniform vec4 uBox; // ladle box in css px
uniform sampler2D uLadle,uShadow,uLeaves,uOil;
uniform vec4 uRip[8]; // x, y, age, strength
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
// Growth rings: an expanding front uncovers rings that stay put, then fade.
// Returns xy = surface slope, z = dark latewood line.
vec3 rings(vec2 p){
  vec3 o=vec3(0);
  for(int i=0;i<8;i++){
    vec4 r=uRip[i]; if(r.w<=0.)continue;
    vec2 d=p-r.xy; float L=length(d)+.001; vec2 n=d/L;
    float reach=360.*(1.-exp(-r.z*.62));
    if(L>reach+40.)continue;
    float wob=(noise(n*1.7+r.xy*.013)-.5)*.26+(noise(n*4.+r.xy*.01)-.5)*.06;
    float q=L*(1.+wob);
    float f=q/21.+.55*sin(q*.031+r.x);           // uneven spacing, like wet and dry years
    float env=smoothstep(reach,reach-70.,L)*exp(-L/210.)*smoothstep(0.,.35,r.z)*(1.-smoothstep(1.4,5.2,r.z))*r.w;
    float ph=6.2832*f;
    o.xy+=n*cos(ph)*env;
    o.z+=pow(.5+.5*sin(ph),7.)*env;
  }
  return o;
}
vec2 cover(vec2 p,vec2 res){float s=max(res.x,res.y*1.25);return vec2(1.-(res.x-p.x)/s,p.y/s);}
float leaves(vec2 p,vec2 res,float lift){
  float w=uTime*.42;
  vec2 uv=cover(p,res);
  vec2 near=uv+vec2(sin(w)+.4*sin(w*2.3+uv.y*5.),cos(w*.8)*.6+.3*sin(w*1.7+uv.x*6.))*.0085+lift;
  vec2 far=uv+vec2(sin(w*.7+1.),cos(w*.55))*.013+lift*1.3;
  float a=texture2D(uLeaves,near).r,b=texture2D(uLeaves,far).g;
  return 1.-(1.-a*.78)*(1.-b*.5);
}
void main(){
  vec2 res=uRes/uDpr, p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  vec3 rg=rings(p);
  vec2 q=p-rg.xy*5.;
  // limewashed plaster
  float broad=fbm(q*.0042),fine=fbm(q*.05);
  float relief=fbm(q*vec2(.018,.03)+3.)-fbm((q+vec2(5.,-5.))*vec2(.018,.03)+3.);
  vec3 col=mix(vec3(.945,.912,.85),vec3(.985,.962,.918),broad*1.25);
  col+=relief*.075+(fine-.5)*.022;
  float glow=smoothstep(1.15,.0,distance(p/res,vec2(.86,.08)));
  col*=mix(vec3(.93,.925,.9),vec3(1.045,1.03,.99),glow);
  float slope=dot(rg.xy,normalize(vec2(-.75,.66)));
  col*=1.+slope*.085;
  col=mix(col,col*vec3(.83,.665,.5),clamp(rg.z*.5,0.,.55));
  // moving dapple
  float lv=leaves(q,res,0.);
  col*=mix(vec3(1.),vec3(.765,.775,.71),lv);
  // cast shadow, cooler where the light is already blocked
  vec2 u=(q-uBox.xy)/uBox.zw;
  float h=uBox.w;
  #define SH(off,ch) texture2D(uShadow,clamp((u+(off)*h/uBox.zw+.25)/1.5,0.,1.)).ch
  float hgt=mix(1.35,.7,smoothstep(.1,.9,u.y));
  float s1=SH(vec2(.007,-.007),r),s2=SH(vec2(.026,-.024)*hgt,g),s3=SH(vec2(.06,-.05)*hgt,b);
  col*=1.-vec3(.34,.40,.47)*s1;
  col*=1.-vec3(.36,.42,.48)*s2;
  col*=1.-vec3(.22,.25,.27)*s3;
  // the ladle
  vec2 lu=(p-rg.xy*.6-uBox.xy)/uBox.zw;
  if(lu.x>0.&&lu.x<1.&&lu.y>0.&&lu.y<1.){
    vec4 t=texture2D(uLadle,lu);
    float lum=dot(t.rgb,vec3(.3,.59,.11));
    float o=texture2D(uOil,lu).r;
    float oil=smoothstep(.18,.62,o+(.42-lum)*.35);     // darker grain drinks first
    vec3 dry=mix(vec3(lum),t.rgb,.66); dry=mix(dry,vec3(.74,.61,.47),.36)*1.12;
    vec3 wet=pow(t.rgb,vec3(1.10))*vec3(1.36,1.24,1.12);
    vec3 wood=mix(dry,wet,oil);
    float edge=oil*(1.-oil)*4.; wood*=1.-edge*.10;
    wood+=vec3(1.,.93,.78)*smoothstep(.42,.72,lum)*oil*.10;
    wood*=mix(vec3(1.),vec3(.80,.80,.76),leaves(p,res,.012));
    wood*=1.+dot(rg.xy,vec2(-.6,.6))*.05;
    col=mix(col,wood,t.a);
  }
  col+=(hash(gl_FragCoord.xy)-.5)*.022;                 // paper grain
  gl_FragColor=vec4(col,1.);
}
`;

export const materialsFrag = `precision highp float;
uniform vec2 uRes,uPt; uniform float uDpr,uMix,uTime,uOpen,uSeed,uNarrow;
uniform sampler2D uA,uB; uniform vec2 uFa,uFb; // focal points
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec2 cover(vec2 p,vec2 r,vec2 f){float s=max(r.x,r.y);vec2 o=(vec2(s)-r)*f;return (p+o)/s;}
// The picture ends the way a slab does: along a growth ring.
float edge(float t){return .825+.052*sin(t*4.6+.5+uSeed*1.9)+.022*sin(t*9.7+uSeed*2.7+uTime*.22)+.008*sin(t*17.+uTime*.3);}
void main(){
  vec2 r=uRes/uDpr,p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr,k=p/r;
  float e,x; // distance past the edge, in px
  if(uNarrow>.5){e=(edge(k.x)+.015)*r.y;x=p.y;}else{e=edge(k.y)*r.x;x=p.x;}
  e*=mix(.0,1.,uOpen);
  float d=x-e;
  // front of rings carrying the next material in
  vec2 v=p-uPt;float L=length(v)+.01;vec2 n=v/L;
  float wob=(noise(n*1.7+uSeed*3.)-.5)*.3+(noise(n*4.+uSeed)-.5)*.07;
  float q=L*(1.+wob),R=uMix*length(r)*1.32;
  float band=(1.-smoothstep(0.,150.,abs(q-R)))*step(.001,uMix)*(1.-step(.999,uMix));
  float ph=6.2832*q/23.;
  vec2 off=n*cos(ph)*band*9.;
  vec3 a=texture2D(uA,cover(p+off,r,uFa)).rgb,b=texture2D(uB,cover(p+off,r,uFb)).rgb;
  float m=smoothstep(R+3.,R-3.,q)*step(.001,uMix);
  vec3 c=mix(a,b,m);
  c*=1.+dot(n,vec2(.7,-.7))*cos(ph)*band*.16;
  c=mix(c,c*vec3(.72,.5,.34),pow(.5+.5*sin(ph),6.)*band*.6);
  c+=(hash(gl_FragCoord.xy)-.5)*.02;
  float al=smoothstep(.8,-.8,d);
  // later rings, echoing the edge out into the paper
  float ring=0.;
  for(int i=1;i<5;i++){float f=float(i);
    float g=f*11.+f*f*1.7+3.*sin((uNarrow>.5?k.x:k.y)*7.+f*1.3+uSeed);
    ring+=(1.-smoothstep(.35,1.25,abs(d-g)))*(.5-.1*f);}
  ring*=smoothstep(.55,1.,uOpen);
  vec3 line=vec3(.604,.388,.231);
  float oa=al+(1.-al)*ring;
  gl_FragColor=vec4(c*al+line*ring*(1.-al),oa);
}
`;
