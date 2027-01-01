// 家の材質に足す GLSL。three.js の標準の材質へ、materials.ts が差し込む

const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.55+ns(p*2.1)*.28+ns(p*4.3)*.17;}
`;

/** 部品を、自分の順番が来たら動かす */
export const VERT = `
attribute vec3 cen;attribute vec3 ofs;attribute float dl;uniform float uP[6];varying vec3 vW;
vec3 mv(vec3 p){
#if PART > 0
float u=uP[PART];float k=clamp((u*1.28-dl)/.28,0.,1.);
#ifdef OLD
k=k*k;p=cen+(p-cen)*(1.-k)+ofs*k;
#else
float e=1.-pow(1.-k,3.);e+=sin(k*3.14159)*.06*(1.-k);p=cen+(p-cen)*smoothstep(0.,.55,k)+ofs*(1.-e);
#endif
#endif
return p;}
`;

/** 色を塗り進める境目（front）と、共通の変数 */
export const FRAGMENT_COMMON = `varying vec3 vW;uniform float uP[6];uniform float uPaint;uniform float uGlow;uniform vec3 uA;uniform vec3 uB;${NOISE}
float front(float u,float q){float s=clamp((vW.x+3.6+2.7-vW.z)/12.6,0.,1.);float w=(ns(vec3(vW.y*3.,s*4.,q*9.))-.5)*.05+(6.-vW.y)*.012;float a=q>.5?u*1.2-.08:clamp((u-.24)/.54,0.,1.)*1.2-.08;return smoothstep(0.,.012,a-s-w);}`;

/** 敷地の端を、まわりの芝になじませる */
export const EDGE_FADE = `
#ifdef EDGE
{float e=min(min(vW.x+7.1,6.1-vW.x),min(vW.z+4.5,5.5-vW.z));diffuseColor.a*=smoothstep(.05,1.15,e+(fbm(vW*2.2)-.5)*1.5);}
#endif
`;

/** 材質の種類ごとの模様 */
export const PATTERNS: Record<string, string> = {
  siding: `float g=smoothstep(0.,.07,fract(vW.y*5.2))*(1.-smoothstep(.97,1.,fract(vW.y*5.2)));vec3 od=mix(vec3(.60,.52,.38),vec3(.80,.74,.62),fbm(vW*vec3(1.5,.32,1.5)));od*=mix(.74,1.,smoothstep(.2,.62,fbm(vW*vec3(3.4,.22,3.4)+7.)));od=mix(od,vec3(.40,.42,.28),.45*smoothstep(1.7,.4,vW.y+fbm(vW*2.)*.9));vec3 c=mix(od,uA,front(uP[2],0.));c=mix(c,uB,front(uPaint,1.));diffuseColor.rgb=c*mix(.70,1.,g);`,
  plank: `float g=smoothstep(0.,.08,fract(vW.x*7.));vec3 nw=mix(diffuse,diffuse*1.18,fbm(vW*vec3(9.,1.,9.)));vec3 od=mix(vec3(.42,.38,.33),vec3(.60,.56,.50),fbm(vW*vec3(8.,.8,8.)));diffuseColor.rgb=mix(od,nw,front(uP[2],0.))*mix(.66,1.,g);`,
  wood: `diffuseColor.rgb*=.86+.28*fbm(vW*vec3(1.2,6.,11.));`,
  rust: `float f=fbm(vW*1.5)*.6+fbm(vW*vec3(5.,2.2,5.))*.4;vec3 c=mix(vec3(.25,.075,.035),vec3(.42,.19,.11),smoothstep(.28,.5,f));c=mix(c,vec3(.50,.36,.29),smoothstep(.5,.68,f));diffuseColor.rgb=c*(.82+.36*ns(vW*14.));`,
  turf: `float f=fbm(vW*2.6);vec3 so=mix(vec3(.38,.27,.17),vec3(.56,.44,.30),f)*(.9+.2*ns(vW*22.));vec3 gr=mix(vec3(.15,.27,.07),vec3(.29,.41,.13),f)*(.85+.3*ns(vW*30.));float d=(vW.x+3.5)/9.6*.62+.04+f*.12;diffuseColor.rgb=mix(so,gr,smoothstep(0.,.06,uP[4]*1.05-d));`,
  grav: `diffuseColor.rgb*=.80+.34*ns(vW*26.);`,
  block: `diffuseColor.rgb*=(.78+.34*fbm(vW*vec3(2.,.8,2.)))*mix(.72,1.,smoothstep(0.,.06,fract(vW.y*5.)));`,
  glass: `float r=smoothstep(.42,.5,fract(vW.x*.21-vW.z*.21+vW.y*.16))*(1.-smoothstep(.62,.72,fract(vW.x*.21-vW.z*.21+vW.y*.16)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.60,.68),r*.35);`,
};
