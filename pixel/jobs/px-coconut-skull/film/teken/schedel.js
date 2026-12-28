// Cross-section of the top of the head: hair, scalp, skull, artery, dura, brain. st = film seconds (3.6 to 21).
import { Veld, rgb, klem, lerp, tussen, gladTussen, raster, hash, hash2, ruis1 } from "./pix.js";
import { K, kokosnoot } from "./gemeen.js";
const B=600,H=640, v=new Veld(B,H), C=(s)=>s.split(" ").map(rgb);
const HUID=C("#e39a80 #cc7862 #b05a52"), BREIN=C("#f0a6a8 #dd858e #c46a7a #9c4a62");
const HIT=5.2;
// shape of the dent: 0..1 depth of the broken plate at x
const vorm=(x)=>{const d=Math.abs(x-300); return d>52?0:d<30?1:(52-d)/22;};
const diep=(st)=>36*gladTussen(st,HIT,6.6)*(1-gladTussen(st,14.0,14.9));
const poel=(st)=>gladTussen(st,7.6,11.6)*(1-gladTussen(st,12.3,13.8));
function teken(ctx, st) {
  v.wis(rgb("#0b1416"));
  for(let y=0;y<260;y++)for(let x=0;x<B;x++) if(raster(x,y,klem(y/340))) v.zet(x,y,rgb("#14303a"));
  const D=diep(st), P=poel(st), open=gladTussen(st,11.8,12.4)*(1-gladTussen(st,15.0,15.8));
  const heal=gladTussen(st,17.6,20.3), huidDicht=gladTussen(st,15.8,19.5);
  const klop=1+0.06*Math.sin(st*7);
  for(let x=0;x<B;x++){
    const bol=Math.round((x-300)*(x-300)/2600), w=vorm(x), dy=Math.round(D*w);
    const huidTop=236+bol+dy, botTop=274+bol+dy, botOnder=344+bol+dy;
    const druk=Math.round(P*klop*62*Math.max(0,1-((x-300)/95)**2));
    const dura=344+bol+Math.max(dy,druk), brein=dura+9;
    // brain
    for(let y=brein;y<H;y++){ const f=Math.sin((x+ruis1(y/23)*40)/17)+Math.sin((y-druk*Math.exp(-(y-brein)/90)+ruis1(x/31)*30)/15);
      let i=Math.abs(f)<0.35?3:f>0.9?0:f>0?1:2; if(y<brein+4)i=0; v.zet(x,y,BREIN[i]); }
    for(let y=dura;y<brein;y++) v.zet(x,y,rgb(y<dura+3?"#cfe0ea":"#8aa9bd"));
    // clot between skull and dura
    for(let y=botOnder;y<dura;y++) v.zet(x,y,hash2(x>>2,(y+Math.floor(st*3))>>2)>0.8?K.bloed:K.bloedD);
    // skull
    const gat=open>0 && Math.abs(x-300)<46*open;
    for(let y=botTop;y<botOnder;y++){ const r=y-botTop; let k=r<14?(r<3?K.botL:K.bot):r>55?(r>66?K.botD:K.bot):(hash2(x>>2,r>>2)>0.6?K.botD:K.spons); v.zet(x,y,k); }
    // scalp
    const flap=Math.abs(x-300)<64*open;
    if(!flap) for(let y=huidTop;y<botTop;y++){ const r=y-huidTop; v.zet(x,y,r<3?HUID[0]:r<24?HUID[1]:HUID[2]); }
    if(!flap && (x%5<2)){ const nieuw=Math.abs(x-300)<64?gladTussen(st,19.0,20.6):1; const l=Math.round((16+hash(x)*14)*(st>15?nieuw:1)*(Math.abs(x-300)<20&&st>HIT?0.4:1));
      for(let i=1;i<=l;i++) v.zet(x+Math.round(i*0.25),huidTop-i,i>l-4?K.haarL:K.haar); }
  }
  // artery
  const gescheurd=st>7.5 && st<14.2;
  for(let x=0;x<B;x++){ const y=Math.round(337+(x-300)*(x-300)/2600+Math.sin(x/38)*3+diep(st)*vorm(x)*0.9);
    if(gescheurd && Math.abs(x-306)<7) continue; v.blok(x,y-4,1,9,K.bloedD); v.blok(x,y-3,1,6,K.bloed); v.zet(x,y-2,K.bloedL); }
  if(gescheurd && st<12.6) for(let i=0;i<26;i++){ const u=(st*1.7+hash(i))%1; v.schijf(306+(hash(i+3)-0.5)*50*u, 340+D+u*(20+P*40), 2.6*(1-u)+1, K.bloedL); }
  // cracks
  const barst=tussen(st,HIT,HIT+0.5)*(1-heal);
  if(barst>0){ for(const s of [-1,1]){ const x0=300+s*52, y0=275+Math.round(52*52/2600);
      v.pad([[x0,y0],[x0-s*5,y0+18],[x0+s*3,y0+34],[x0-s*4,y0+52],[x0+s*1,y0+69]].slice(0,2+Math.round(barst*3)),K.lijn,barst>0.5?4:2);
      v.pad([[x0,y0+18],[x0+s*22,y0+26],[x0+s*38,y0+20]],K.lijn,barst>0.6?2:1); }
    v.pad([[292,275+D],[302,296+D],[294,318+D],[300,344+D]],K.lijn,2);
    for(let i=0;i<14;i++) v.blok(Math.round(256+hash(i)*88), Math.round(300+hash(i+4)*40+D), 3,3, K.botL); }
  if(st>17.6 && heal<1.01){ for(const x0 of [248,352,297]){ const y=Math.round(276+(x0-300)**2/2600); for(let i=0;i<Math.round(66*heal);i+=2) v.blok(x0-3+((i>>1)%2),y+i,6,2,heal<0.85?rgb("#f7b9a4"):K.botL);} }
  // titanium plate
  if(st>14.8){ const y=270; v.blok(236,y,128,5,rgb("#c3d3de")); v.blok(236,y,128,2,K.wit); for(const x of [240,268,328,356]) v.schijf(x,y+2,3,rgb("#6f7f90")); }
  // scalp wound and stitches
  if(st>HIT+0.3 && open<0.05){ const w=1-huidDicht;
    if(w>0){ v.veelhoek([[300-9*w,236+D],[300+9*w,236+D],[300,236+D+36*w]],K.bloed); for(let i=0;i<22;i++){const u=(st*0.5+hash(i))%1; if(st<11.8) v.schijf(300+(hash(i+1)-0.5)*70*u,236+D-22*Math.sin(Math.PI*u)+u*20,2,K.bloed);} }
    if(st>15.4 && st<18.6) for(let y=240;y<268;y+=9) v.lijn(290,y,310,y+4,K.lijn,2); }
  // heavier damage: spurting and pooling blood, torn fibers, burst vessels, bone shards, nerves firing
  const sinds=st-HIT;
  if(sinds>0 && st<15.8){ const top=236+D, weg=1-gladTussen(st,11.6,12.6);
    const w=Math.round(120*gladTussen(st,HIT,9.0)*(1-gladTussen(st,13.6,15.6)));
    for(let x=-w;x<=w;x++){ if(Math.abs(x)<64*open) continue; const y=Math.round(236+(x*x)/2600+D*vorm(300+x)), dik=Math.round(3+6*(1-Math.abs(x)/(w+1))); v.blok(300+x,y-dik+2,1,dik,K.bloed); v.zet(300+x,y-dik+2,K.bloedL); }
    for(const s of [-1,1]) for(let k=0;k<3;k++){ const x=s*(22+k*30); if(Math.abs(x)>=w || Math.abs(x)<64*open) continue; const n=Math.round(34*gladTussen(st,HIT+0.6+k*0.5,HIT+2.6+k*0.5)); v.blok(300+x,Math.round(238+D*vorm(300+x)),4,n,K.bloed); v.schijf(302+x,238+D*vorm(300+x)+n,3,K.bloed); }
    // torn muscle fibers hanging into the wound
    if(open<0.05) for(let k=0;k<5;k++){ const y=247+D+k*6, g=gladTussen(st,HIT+0.1+k*0.06,HIT+0.5+k*0.06)*(1-huidDicht);
      if(g>0) for(const s of [-1,1]){ const x0=300+s*(26-k*3), x1=300+s*(9-k)*(1.4-g*0.4); v.lijn(x0,y,x1,y+7*g+(s>0?3:0),K.bloedD,3); v.lijn(x0,y-1,x1,y+6*g+(s>0?3:0),K.bloedL,1); } }
    // spurts
    if(weg>0) for(let i=0;i<46;i++){ const u=(st*1.25+hash(i+90))%1, x=300+(hash(i+91)-0.5)*190*u, y=top-(90+hash(i+92)*90)*u+110*u*u; v.schijf(x,y,((1-u)*3.5+1)*weg,i%3?K.bloed:K.bloedL); }
    // burst vessels under the skull
    for(const [bx,d] of [[246,0.25],[356,0.55]]) if(sinds>d && st<12.4){ const by=350+(bx-300)**2/2600+D*vorm(bx);
      v.lijn(bx-16,by-8,bx-3,by,K.bloedD,4); v.lijn(bx+4,by+3,bx+17,by+11,K.bloedD,4);
      for(let i=0;i<9;i++){ const u=(st*1.8+hash(i+bx))%1; v.schijf(bx+(hash(i+bx+1)-0.5)*34*u,by+u*26,2.6*(1-u)+1,K.bloedL); } }
    // bone shards: driven down into the brain cover, one up through the scalp
    if(st<12.4){ const g=gladTussen(st,HIT+0.15,HIT+0.9);
      for(const [x,y,r,sch] of [[268,346,13,6],[296,358,16,-7],[327,348,12,5],[314,366,8,-3]]){ if(g<=0) continue;
        const Y=Math.round(y+D+(y>300?10*g:-16*g)), punten=[[x-r,Y-r*0.15],[x+sch*0.6,Y-r*0.9],[x+r*0.25,Y-r*0.2],[x+r*1.1,Y+r*0.35],[x-sch*0.3,Y+r*0.5]];
        v.veelhoek(punten,K.bot); v.pad([...punten,punten[0]],K.lijn,2); v.zet(x,Y-2,K.botL); } }
    // a sharp piece of bone breaks up through the torn scalp
    if(st<12.4){ const g=gladTussen(st,HIT+0.4,HIT+1.3); if(g>0){ const y=284+D, p=[[262,y],[268,y-20*g],[266,y-30*g],[281,y-56*g],[279,y-28*g],[284,y-18*g],[282,y]];
      v.veelhoek(p,K.bot); v.pad(p,K.lijn,2); v.lijn(279,y-50*g,277,y-30*g,K.bloed,3); } }
    // nerves firing
    if(sinds<2.6 && Math.floor(st*12)%3) for(let i=0;i<8;i++){ const a=Math.PI*(0.05+i/7*0.9), r=70+((st*60+i*11)%34), x=300+Math.cos(a)*r*1.3, y=262-Math.sin(a)*r*0.7+D;
      v.pad([[x,y],[x+Math.cos(a)*9+5,y-Math.sin(a)*9],[x+Math.cos(a)*13-4,y-Math.sin(a)*15],[x+Math.cos(a)*24,y-Math.sin(a)*24]],rgb("#ffe34d"),2); } }
  // surgeons: suction tube and forceps
  if(open>0.3 && st<15){
    const uit=gladTussen(st,13.9,14.6)*150, sx=318, sy=lerp(60,352,gladTussen(st,11.9,12.5))-uit;
    v.lijn(sx+90,sy-200,sx,sy,rgb("#6f7f90"),12); v.lijn(sx+90,sy-200,sx,sy,rgb("#c3d3de"),7);
    if(st>12.4&&st<13.8) for(let i=0;i<9;i++){ const u=(st*2+i/9)%1; v.schijf(sx+u*80,sy-u*178,3,K.bloed); }
    const gy=lerp(80,266+D,gladTussen(st,13.3,14.0))-uit;
    v.lijn(206,gy-160,270,gy,rgb("#c3d3de"),6); v.lijn(184,gy-150,262,gy+4,rgb("#8fa3b3"),6); }
  // white blood cells cleaning
  if(st>15 && st<18.2) for(let i=0;i<7;i++){ const u=gladTussen(st,15.0+i*0.1,16.3+i*0.1), tx=262+i*13, ty=316+(i%3)*10;
    const x=lerp(i%2?190:410,tx,u)+Math.sin(st*5+i)*3, y=lerp(400+i*6,ty,u), r=9*(1-gladTussen(st,17.6,18.2));
    v.schijf(x,y,r+1,rgb("#7c88c8")); v.schijf(x,y,r,rgb("#eef0ff")); v.schijf(x-2,y-1,r*0.35,rgb("#8a6fd0")); v.schijf(x+4,y+2,r*0.3,rgb("#8a6fd0"));
    const br=4*(1-gladTussen(st,16.5,17.4)); if(br>0.5) v.blok(Math.round(tx+8),Math.round(ty-2),br,br,K.bloedD); }
  // coconut
  if(st<8.4 && !(st>7.9)){ const y = st<HIT? lerp(60,236-60,tussen(st,3.6,HIT)) : st<6.6? 236-60+diep(st) : lerp(212,-40,gladTussen(st,6.8,7.9));
    kokosnoot(v,300,Math.round(y),60,0.4); }
  // face window: fine at first, then passes out
  if(st>8.6 && st<11.7){ const x=374,y=168, weg=st>10.3;
    v.schijf(x,y,37,K.wit); v.schijf(x,y,34,rgb(weg?"#2a2030":"#6fb6ee")); v.schijf(x,y+5,23,rgb(weg?"#b9a18c":"#e3a374")); v.ellips(x,y-13,23,10,K.haar);
    for(const s of [-1,1]){ if(weg) v.lijn(x+s*9-4,y+5,x+s*9+4,y+5,K.lijn,2); else v.schijf(x+s*9,y+4,3,K.lijn); }
    if(weg){ v.ellips(x,y+18,5,4,K.lijn); } else v.pad([[x-8,y+16],[x,y+20],[x+8,y+16]],K.lijn,2); }
  v.naarCtx(ctx);
}
function anker(n,st){ const D=diep(st);
  return ({ kokos:{x:300,y:st<HIT?lerp(60,176,tussen(st,3.6,HIT)):176+D}, bot:{x:262,y:300+D}, slagader:{x:300,y:366}, chirurg:{x:320,y:340},
    afweer:{x:288,y:318}, nieuw:{x:297,y:308}, plek:{x:300,y:240} })[n]||{x:300,y:250}; }
export default { naam:"schedel", breed:B, hoog:H, achtergrond:"#0b1416", teken, anker };
