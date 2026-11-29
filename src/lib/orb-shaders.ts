export const diskFraction = 742 / 900;

export const orbVertex = `
varying vec2 vUv;
varying vec3 vSurface;
void main() {
  vUv = uv;
  vSurface = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

export const surfaceFragment = `
uniform vec2 uPointer;
uniform float uTime, uView;
varying vec3 vSurface;
float capsule(vec2 p, vec2 center) {
  p -= center;
  p.y -= clamp(p.y,-.19,.19);
  return 1.-smoothstep(.102,.115,length(p));
}
void main() {
  vec2 p = vSurface.xy;
  vec2 reflection = p - uPointer*.09;
  float r = length(p);
  vec3 color = vec3(.032,.039,.063);
  color += vec3(.29,.32,.57)*exp(-9.*dot(reflection-vec2(-.36,.67),reflection-vec2(-.36,.67)));
  color += vec3(.28,.084,.24)*exp(-4.3*dot(reflection-vec2(.65,-.5),reflection-vec2(.65,-.5)));
  color += vec3(.055,.12,.16)*exp(-8.*dot(reflection+vec2(.59,.48),reflection+vec2(.59,.48)));
  float angle = atan(p.y,p.x)+.22*sin(uTime*.4)+uView;
  vec3 ring = .48+.21*cos(angle+vec3(.9,2.05,0.));
  ring += .21*max(0.,p.y);
  color = mix(color,ring,smoothstep(.825,.89,r)*(.85+.15*max(0.,p.y)));
  color += vec3(.19,.23,.31)*exp(-160.*abs(r-.982));
  vec2 face = p - uPointer*.27;
  float eyes = max(capsule(face,vec2(-.23,0.)),capsule(face,vec2(.23,0.)));
  vec3 eyeColor = mix(vec3(.47,.55,.69),vec3(.93,.96,1.),smoothstep(-.1,.48,face.y));
  float gray = dot(color,vec3(.2126,.7152,.0722));
  gl_FragColor = vec4(vec3(mix(gray*.43,dot(eyeColor,vec3(.2126,.7152,.0722)),eyes)),1.);
}`;

export const coronaFragment = `
uniform float uTime;
varying vec2 vUv;
void main() {
  vec2 p = (vUv-.5)*(2./.82444);
  float r = length(p);
  float a = atan(p.y,p.x)+uTime*.2;
  vec3 glow = .46+.34*cos(a+vec3(1.7,2.8,0.));
  float halo = .52*exp(-pow((r-1.015)*12.,2.))*(1.-smoothstep(1.11,1.21,r));
  vec2 spark = p - mat2(cos(uTime*.13),sin(uTime*.13),-sin(uTime*.13),cos(uTime*.13))*vec2(.88,.75);
  float star = .88*exp(-19000.*dot(spark,spark))+.27*exp(-1150.*dot(spark,spark));
  gl_FragColor = vec4(vec3(mix(dot(glow,vec3(.2126,.7152,.0722))*.42,.71,clamp(star*4.,0.,1.))),halo*.68+star);
}`;


