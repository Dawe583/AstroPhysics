// Orthographic ray intersections. Pixel centers are in logical top-left coordinates.
// Colors below are display-referred, including the artistic exposure lift on the night side.
uniform vec2 size;
uniform sampler2D lroc, lola, dayMap, nightMap, clouds;
uniform vec3 moonDisc, earthDisc, sun, light, shadow;
uniform mat3 moonAxes, earthAxes;
uniform float eclipse, projectedEarth;
uniform bool moonInFront;
varying vec2 screen;

vec2 texCoord(vec3 p){
  return vec2(0.5+atan(p.x,p.z)/6.2831853,0.5+asin(clamp(p.y,-1.,1.))/3.14159265);
}

// A longitude jump at ±180 degrees must not select the coarsest mip level.
vec4 mapped(sampler2D source, vec2 uv){
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  dx.x-=floor(dx.x+.5);
  dy.x-=floor(dy.x+.5);
  return textureGrad(source,uv,dx,dy);
}

vec3 terrain(vec2 uv,vec3 n) {
  // LOLA heights span 21 km. Central differences in local east and north.
  vec2 dx=vec2(1./4096.,0.), dy=vec2(0.,1./2048.);
  float east=mapped(lola,uv+dx).r-mapped(lola,uv-dx).r;
  float north=mapped(lola,uv+dy).r-mapped(lola,uv-dy).r;
  vec3 tangent=normalize(vec3(n.z,0.,-n.x)+vec3(1e-7,0.,0.));
  vec3 bitangent=cross(n,tangent);
  return normalize(n-6.1*(east*tangent/max(.19,length(n.xz))+north*bitangent));
}

vec4 moon(vec2 px) {
  vec2 p=(px-moonDisc.xy)*vec2(1.,-1.)/moonDisc.z;
  float r=length(p);
  if(r>1.+.8/moonDisc.z) return vec4(0.);
  vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
  vec3 local=moonAxes*n;
  vec2 uv=texCoord(local);
  vec3 rock=mapped(lroc,uv).rgb;
  float slope=dot(terrain(uv,local), moonAxes*light);
  float mu=dot(n,light);
  float incidence=max(0.,mix(mu,slope,.90))*smoothstep(-.075,.035,mu);
  float lommel=2.*incidence/max(.055,incidence+n.z);
  float diffuse=.57*pow(incidence,.63)+.43*min(1.12,lommel);
  vec3 albedo=pow(rock,vec3(1.38))*1.68;
  vec3 reflected=vec3(.078,.103,.155)*(.65+.35*n.z);
  vec3 direct=vec3(1.06,1.035,1.)*diffuse;
  if(eclipse>0. && length(shadow)<7.) {
    // Radial distance from the shadow axis in lunar radii, penumbral soft edge.
    vec3 d=n-shadow;
    float dist=length(d-light*dot(d,light));
    float inner=projectedEarth-eclipse;
    float exposed=smoothstep(inner,projectedEarth+eclipse,dist);
    vec3 copper=mix(vec3(.49,.088,.037),vec3(1.34,.66,.285),smoothstep(.0,inner+.44,dist));
    direct*=mix(copper,vec3(1.),smoothstep(inner-.26,inner+.68,dist))*(.92+.08*exposed);
    direct*=.95+.05*exposed;
    reflected*=.4;
  }
  vec3 color=albedo*(reflected+direct);
  float a=clamp(.5+(1.-r)*moonDisc.z,0.,1.);
  return vec4(color*a,a);
}

vec4 earth(vec2 px) {
  vec2 p=(px-earthDisc.xy)*vec2(1.,-1.)/earthDisc.z;
  float r=length(p);
  if (r>1.46) return vec4(0.);
  vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
  float mu=dot(n,sun);
  float day=smoothstep(-.095,.17,mu);
  float rim=max(0.,1.-n.z);
  float facing=clamp(.5+.5*mu,0.,1.);
  vec3 air=vec3(.093,.412,1.);
  float altitude=max(0.,r-1.);
  float halo=(.38+.62*facing)*(.98*exp(-altitude*109.)+.29*exp(-altitude*17.));
  vec3 fringe=air+vec3(.32,.43,.15)*exp(-altitude*172.);
  if(r>1.+.8/earthDisc.z) return vec4(fringe*halo,min(1.,halo));
  vec2 uv=texCoord(earthAxes*n);
  vec3 base=mapped(dayMap,uv).rgb;
  float water=smoothstep(.04,.22,base.b-base.r);
  float cloud=mapped(clouds,uv).r;
  float shadowCloud=mapped(clouds,uv+vec2(.0013,.0008)).r;
  float glint=pow(max(0.,dot(n,normalize(sun+vec3(0.,0.,1.)))),53.);
  vec3 land=base*vec3(1.05,1.14,1.32)+water*(glint*vec3(1.,.88,.65)+vec3(0.,.025,.11));
  vec3 lit=mix(land*(1.-shadowCloud*.27),vec3(.99,1.,1.05),smoothstep(.07,.82,cloud))*pow(max(mu,0.),.4);
  vec3 night=mapped(nightMap,uv).rgb*vec3(1.32,1.03,.82)*(1.-.6*cloud)+vec3(.004,.012,.035);
  vec3 color=mix(night,lit*1.1,day);
  color+=vec3(.42,.14,.026)*exp(-abs(mu)*18.)*rim;
  color+=air*(.24+day*.68)*pow(rim,2.4)+vec3(.28,.65,1.)*pow(rim,9.)*.8;
  float a=clamp(.5+(1.-r)*earthDisc.z,0.,1.);
  return mix(vec4(fringe*halo,min(1.,halo)),vec4(color,1.),a);
}
void main() {
  vec2 px=screen*size;
  vec4 a=moon(px), b=earth(px);
  gl_FragColor=moonInFront?a+(1.-a.a)*b:b+(1.-b.a)*a;
}
