// מראה קולנועי: עומק שדה בשיחות, ואחריו צבע, גרעיניות ועיוות קל בשוליים
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
const vert = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

export function dofPass(taps) {
  const p = new ShaderPass(new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: .08 }, far: { value: 160 }, focus: { value: 2 }, amt: { value: 0 }, asp: { value: 1 } }, vertexShader: vert,
    fragmentShader: `uniform sampler2D tDiffuse,tDepth;uniform float near,far,focus,amt,asp;varying vec2 vUv;
      float dist(vec2 u){float z=texture2D(tDepth,u).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
      float coc(float d){return clamp((d-focus-.35)/(d+.6),0.,1.);}
      void main(){float d=dist(vUv),c=coc(d)*amt;vec3 s=texture2D(tDiffuse,vUv).rgb;float w=1.;
        float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*2.4;
        for(int i=1;i<=${taps};i++){float f=float(i),r=sqrt(f/${taps}.)*.0135*amt;vec2 u=vUv+vec2(cos(f*2.39996+j),sin(f*2.39996+j)*asp)*r;float dd=dist(u),cc=coc(dd)*amt;
          float k=dd<d-.25?cc:c;vec3 t=min(texture2D(tDiffuse,u).rgb,vec3(6.));k=smoothstep(0.,.35,k)*step(sqrt(f/${taps}.),max(k*1.6,.0001));k*=1.+dot(t,vec3(.25));s+=t*k;w+=k;}
        gl_FragColor=vec4(s/w,1.);}` }));
  p.enabled = false; return p;
}

export function gradePass() {
  return new ShaderPass(new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, t: { value: 0 }, warm: { value: 0 }, day: { value: 0 } }, vertexShader: vert,
    fragmentShader: `uniform sampler2D tDiffuse;uniform float t,warm,day;varying vec2 vUv;
      void main(){vec2 q=vUv-.5;float r2=dot(q,q),ca=mix(.010,.0015,day);vec3 c=vec3(texture2D(tDiffuse,vUv+q*r2*ca).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-q*r2*ca).b);
        vec2 px=1./vec2(textureSize(tDiffuse,0));vec3 nb=(texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb)*.25;c+=clamp((c-nb)*.55,-.07,.07);
        float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.04);
        c=clamp((c-.012)/.988,0.,1.);c=mix(c,c*c*(3.-2.*c),.36);
        l=dot(c,vec3(.2126,.7152,.0722));c+=mix(vec3(-.006,.004,.014),vec3(.016,.005,-.014),smoothstep(.05,.6,l))*(1.-warm*.4);
        float n=fract(sin(dot(gl_FragCoord.xy+t*61.7,vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*.02*(1.-l*.7);
        c*=1.-r2*mix(.34,.1,day);gl_FragColor=vec4(c,1.);}` }));
}
