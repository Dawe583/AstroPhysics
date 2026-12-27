import data from "@/data/sky.json";

// XHIP subset via D3-Celestial. Coordinates in degrees, RA wrapped at 180°.
// Attribution and BSD terms in public/cosmos/catalog.txt.
export type Star = [hip:number, ra:number, dec:number, magnitude:number, bv:number, name:string, constellation:string];
export const stars = data.stars as Star[];
export type Camera = { ra:number; dec:number; zoom:number };
export const home: Camera = { ra:86, dec:-5, zoom:1 };
export const clamp = (x:number, min:number, max:number) => Math.min(max, Math.max(min,x));
const rad = Math.PI / 180;
export function projection({ra,dec,zoom}: Camera,w:number,h:number) {
  const scale = Math.min(w,h)*.98*zoom;
  const sin = Math.sin(dec*rad), cos = Math.cos(dec*rad);
  return (lon:number,lat:number) => {
    const d = (ra-lon)*rad, a = Math.cos(lat*rad), b = Math.sin(lat*rad);
    const c = a*Math.cos(d), z = b*sin+c*cos;
    if (z < 0) return null;
    const k = 2*scale/(1+z);
    return [w/2 + k*a*Math.sin(d), h/2 - k*(b*cos-c*sin)];
  };
}
export function paint(canvas:HTMLCanvasElement, camera:Camera, selected:Star, lines:boolean, labels:boolean, grid:boolean) {
  const {clientWidth:w,clientHeight:h} = canvas;
  const ctx=canvas.getContext("2d");
  if(!ctx || !w || !h) return [];
  const dpr=Math.min(devicePixelRatio,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  const project=projection(camera,w,h);
  function stroke(path:number[][]) {
    if(!ctx) return;
    let pen=false;
    for(const [lon,lat] of path) {
      const p=project(lon,lat);
      if(!p){pen=false;continue}
      if(pen) ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]);
      pen=true;
    }
  }
  if(grid){
    ctx.beginPath();
    for(let i=0;i<360;i+=15) stroke(Array.from({length:91},(_,j)=>[i,j*2-90]));
    for(let i=-75;i<=75;i+=15) stroke(Array.from({length:181},(_,j)=>[j*2,i]));
    ctx.strokeStyle="#96b9ff24"; ctx.stroke();
  }
  if(lines) {
    ctx.beginPath();
    data.lines.forEach(stroke);
    ctx.strokeStyle="#74caff85";ctx.stroke();
  }
  const visible:{x:number;y:number;star:Star}[]=[];
  const boxes:number[][]=[];
  ctx.font="12px system-ui";
  for(const star of stars){
    const [,ra,dec,mag,bv,name]=star;
    const p=project(ra,dec);
    if(!p) continue;
    const [x,y]=p;
    if(x<0||x>w||y<0||y>h) continue;
    visible.push({x,y,star});
    const r=Math.max(.65,3.8-.62*mag);
    const color=bv>1.3?"#ffab72":bv>.65?"#ffdfa9":bv>.15?"#fffbea":"#b9dfff";
    if(mag<2.8){
      ctx.strokeStyle=color+"70";ctx.beginPath();
      ctx.moveTo(x-r*2,y);ctx.lineTo(x+r*2,y);ctx.moveTo(x,y-r*2);ctx.lineTo(x,y+r*2);ctx.stroke();
    }
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    if(star===selected){
      ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.strokeStyle="#77fff5";ctx.stroke();
    }
    if(labels && name && (mag<1.9+Math.log(camera.zoom)||star===selected)) {
      const width=ctx.measureText(name).width, left=x+15+width>w?x-15-width:x+15;
      if(boxes.some(([a,b,c])=>Math.abs(y-b)<18 && left<c && left+width>a)) continue;
      ctx.fillStyle="#090d21bc";ctx.fillRect(left-3,y-10,width+6,17);
      ctx.fillStyle=star===selected?"#80fff7":"#ecf2ff";ctx.fillText(name,left,y+3);
      boxes.push([left-4,y,left+width+4]);
    }
  }
  return visible;
}
