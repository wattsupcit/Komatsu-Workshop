// Outside shot: man under a palm. st 0-0.8 coconut falls, 0.8 impact. st >= 100 healed, months later.
import { Veld, rgb, klem, lerp, tussen, gladTussen, raster, hash, hash2 } from "./pix.js";
import { K, kokosnoot } from "./gemeen.js";
const B=400,H=640, v=new Veld(B,H);
const C = (s)=>s.split(" ").map(rgb);
const LUCHT=C("#2f7fd6 #4a9ae6 #6fb6ee #99d2f4 #c6ecf8"), ZEE=C("#0f5f8c #157aa6 #27a0bd"), ZAND=C("#c99a5b #e0b774 #f0cf8e #f9e2aa");
const BLAD=C("#0c3a24 #16603a #2a8a46 #58b552"), STAM=C("#4a2c1a #704522 #96622e"), HUID=C("#7a3c28 #a85c3a #c98055 #e3a374 #f4c394"), HEMD=C("#8c1f2c #c2333a #e6564a");
function verloop(y0,y1,T){ for(let y=y0;y<y1;y++){const t=klem((y-y0)/(y1-y0),0,0.999)*(T.length-1),b=Math.floor(t);for(let x=0;x<B;x++)v.zet(x,y,raster(x,y,t-b)?T[b+1]:T[b]);} }
function ovaal(cx,cy,rx,ry,T){ for(let y=-ry-2;y<=ry+2;y++)for(let x=-rx-2;x<=rx+2;x++){const d=Math.hypot(x/rx,y/ry);if(d>1.035)continue;const X=Math.round(cx+x),Y=Math.round(cy+y);if(d>0.965){v.zet(X,Y,K.lijn);continue;}
  const l=klem(0.72-(x/rx+y/ry)*0.22-d*d*0.2,0,0.999)*(T.length-1),b=Math.floor(l);v.zet(X,Y,raster(X,Y,klem((l-b-0.5)*3+0.5))?T[b+1]:T[b]);} }
function blad(x0,y0,dx,dy,len){ for(let i=0;i<=len;i++){const u=i/len,x=x0+dx*u*len,y=y0+dy*u*len+u*u*46,w=Math.sin(Math.PI*u)*15+1;
  for(let j=-w;j<=w;j++){ if(Math.abs(j)>3&&((i+Math.abs(j))%5)<2)continue; v.zet(Math.round(x),Math.round(y+j),BLAD[j<-w*0.4?3:j<0?2:j<w*0.5?1:0]);}
  v.zet(Math.round(x),Math.round(y),BLAD[0]);} }
function teken(ctx, st) {
  const heel = st>=50, na = heel?0:st-0.8;
  verloop(0,430,LUCHT);
  for(const [x,y,r] of [[255,215,16],[275,208,22],[298,217,14],[120,300,12],[136,294,17]]) v.ellips(x,y,r,r*0.6,rgb("#eefaff"));
  verloop(430,500,ZEE); for(let i=0;i<40;i++) v.blok(Math.floor(hash(i)*B),434+Math.floor(hash(i+50)*60),7,1,rgb("#bfeaf0"));
  verloop(500,H,ZAND); for(let i=0;i<500;i++) v.zet(Math.floor(hash(i+9)*B),502+Math.floor(hash(i+777)*138),ZAND[0]);
  for(let y=170;y<560;y++){const x=62+Math.round(Math.sin((y-170)/130)*-14+(y-170)*0.03),w=13+(y-170)/60;
    for(let i=-w;i<=w;i++) v.zet(Math.round(x+i),y,Math.abs(i)>w-1?K.lijn:STAM[(y%14<2)?0:i<-2?2:1]);}
  for(const [a,b,l] of [[1,-0.18,150],[0.9,0.22,110],[0.45,-0.55,90],[-1,-0.1,80],[-0.8,0.5,70],[0.1,-0.8,70]]) blad(60,172,a,b,l);
  for(const [x,y] of [[78,188],[58,194],[96,180]]) kokosnoot(v,x,y,13);
  // body
  const duik = na>0 ? Math.round(14*Math.exp(-na*5)*Math.min(1,na*20)) : 0;
  v.veelhoek([[92,640],[108,548],[156,512],[244,512],[292,548],[308,640]],HEMD[1]);
  v.pad([[92,640],[108,548],[156,512],[200,528],[244,512],[292,548],[308,640]],K.lijn,3);
  for(let y=560;y<640;y+=22) v.schijf(200,y,3,HEMD[2]);
  v.blok(178,470+duik,44,56,HUID[2]); v.lijn(178,474+duik,178,520,K.lijn,2); v.lijn(222,474+duik,222,520,K.lijn,2);
  const cy=428+duik;
  ovaal(131,cy+6,13,20,HUID); ovaal(269,cy+6,13,20,HUID);
  ovaal(200,cy,70,76,HUID);
  for(let y=-82;y<=-14;y++)for(let x=-76;x<=76;x++){const d=Math.hypot(x/74,(y+4)/76), rand=-34+ (Math.abs(x)>48?26:0)+((x+200)%11<5?5:0); if(d<=1&&y<rand){const X=200+x,Y=cy+y;v.zet(X,Y,d>0.96?K.lijn:hash2(x>>1,y>>2)>0.72?K.haarL:K.haar);}}
  // face
  for(const s of [-1,1]){ const ex=200+s*28, ey=cy+4;
    if(!heel && na>0){ v.lijn(ex-9,ey-7,ex+9,ey+7,K.lijn,3); v.lijn(ex-9,ey+7,ex+9,ey-7,K.lijn,3); }
    else if(heel){ v.pad([[ex-9,ey+3],[ex,ey-4],[ex+9,ey+3]],K.lijn,3); }
    else { v.ellips(ex,ey,9,7,K.wit); v.schijf(ex,ey+1,4,K.lijn); v.zet(ex-1,ey-1,K.wit); }
    v.lijn(ex-11,ey-15-(!heel&&na>0?s*-6:0),ex+11,ey-15-(!heel&&na>0?s*6:0),K.haar,3); }
  v.pad([[200,cy+10],[194,cy+28],[203,cy+30]],HUID[0],2);
  if(!heel && na>0){ v.ellips(200,cy+50,17,14,K.lijn); v.blok(190,cy+39,21,4,K.wit); }
  else v.pad([[182,cy+46],[192,cy+53],[208,cy+53],[218,cy+46]],K.lijn,3);
  // coconut
  if(heel) kokosnoot(v,306,600,34,0.7);
  else if(na<=0){ const u=tussen(st,0.05,0.8); const y=lerp(150,cy-76-36,u*u); kokosnoot(v,200,y,38,st*5);
    for(let i=-2;i<=2;i++) if(u>0.2) v.blok(200+i*14,y-58-Math.abs(i)*6,2,18,K.wit); }
  else { const u=tussen(na,0.12,0.8); kokosnoot(v,200+u*108,(cy-112)+u*u*(600-cy+112)-Math.sin(Math.PI*Math.min(1,u*1.3))*60,Math.round(38-u*4),na*6);
    if(na<0.7){ for(let i=0;i<10;i++){const a=Math.PI+ i*Math.PI/9, r0=30+na*120; v.lijn(200+Math.cos(a)*r0,cy-70+Math.sin(a)*r0*0.7,200+Math.cos(a)*(r0+18),cy-70+Math.sin(a)*(r0+18)*0.7,K.wit,3);} }
    if(na>0.15){ const n=Math.round(gladTussen(na,0.15,0.9)*46); for(const [x,l] of [[196,n],[214,n*0.6]]){ v.blok(x,cy-66,4,l,K.bloed); v.schijf(x+1,cy-66+l,3,K.bloed);} v.ellips(200,cy-66,16,5,K.bloedD);} }
  // heavier hit: scalp splits, blood spurts, runs down the face and soaks the shirt
  if(!heel && na>0){ const o=gladTussen(na,0.02,0.16), top=cy-68;
    v.veelhoek([[200-26*o,top],[194,top-5*o],[201,top+10*o],[207,top-3*o],[200+28*o,top+2],[206,top+5*o],[197,top+15*o],[190,top+6*o]],K.bloedD);
    v.pad([[200-22*o,top+1],[195,top+4],[201,top+9*o],[208,top+3],[200+23*o,top+2]],K.bloedL,2);
    for(const [x,len,d] of [[187,104,0.1],[213,132,0.22],[250,88,0.4],[155,70,0.55]]){ const n=Math.round(len*gladTussen(na,d,d+0.9));
      for(let i=0;i<n;i++){ const X=Math.round(x+Math.sin(i/13+x)*3); v.blok(X-2,top+6+i,i<n*0.5?6:4,1,K.bloed); v.zet(X-2,top+6+i,K.bloedD); }
      if(n>4) v.schijf(x+Math.round(Math.sin(n/13+x)*3),top+6+n,4,K.bloed); }
    const vlek=gladTussen(na,0.6,1.5); if(vlek>0.05) v.ellips(208,548,26*vlek,17*vlek,K.bloedD);
    for(let i=0;i<60;i++){ const a=na-0.02-hash(i+60)*0.5; if(a<=0||a>0.6) continue;
      const x=200+(hash(i+61)-0.5)*330*a, y=top-(90+hash(i+62)*150)*a+430*a*a; v.schijf(x,y,i%4?2:4,i%3?K.bloed:K.bloedL); } }
  v.naarCtx(ctx);
}
const anker=(n,st)=>({x:200,y:st>=50?356:364});
export default { naam:"buiten", breed:B, hoog:H, achtergrond:"#2f7fd6", teken, anker };
