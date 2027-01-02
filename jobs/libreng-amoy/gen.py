# TEST job: no voiceover. Estimated timing + silent voice.mp3.
import json,subprocess,re
L=[("Narrator","Siningil si Juan dahil lang umamoy ng ulam."),("Narrator","Tanghaling tapat, kanin lang ang baon niya."),("Juan","Ang bango ng adobo... ito na lang ang uulamin ko."),("Narrator","Singhot, subo. Singhot, subo. Ubos ang kanin."),("Aling Bebang","Hoy! Bayaran mo 'yan!"),("Juan","Ang alin po? Wala naman akong kinain!"),("Aling Bebang","Inamoy mo! Singkuwenta pesos!"),("Narrator","Umabot ang away kay Kapitan."),("Aling Bebang","Kap, ninakaw niya ang bango ng adobo ko!"),("Kapitan","Totoo ba, Juan? Inamoy mo?"),("Juan","Opo, Kap... ang sarap po, e."),("Kapitan","Kung ganoon... dapat kang magbayad."),("Narrator","Tuwang-tuwa si Aling Bebang. Halos maiyak si Juan."),("Juan","Limang piso lang po ang pera ko."),("Kapitan","Sapat na 'yan. Ihulog mo sa mesa."),("Narrator","Kumalansing ang mga barya."),("Kapitan","Narinig mo, Bebang?"),("Aling Bebang","Opo! Akin na po!"),("Kapitan","Bayad ka na. Amoy ang kinuha niya... kaya tunog ang bayad."),("Aling Bebang","Ha?!"),("Juan","Teka po, Aling Bebang... narinig n'yo ang barya ko. Singkuwenta po!")]
t=0.2;out=[];srt=[]
def ts(s):return "%02d:%02d:%06.3f"%(s//3600,s%3600//60,s%60)
for i,(w,x) in enumerate(L):
    d=max(1.0,len(x.split())/3.2+0.35)
    out.append({"n":i+1,"who":w,"text":x,"start":round(t,2),"end":round(t+d,2)});srt.append(f"{i+1}\n{ts(t).replace('.',',')} --> {ts(t+d).replace('.',',')}\n{x}\n");t+=d+0.15
total=round(t+1.5,2)
json.dump({"estimated":True,"duration":total,"frames":round(total*30),"lines":out},open("timing.json","w"),indent=1,ensure_ascii=False)
open("voice.srt","w").write("\n".join(srt));open("script.txt","w").write("\n".join(x for _,x in L)+"\n")
open("script_tagged.txt","w").write("\n".join(f"{w}: {x}" for w,x in L)+"\n")
subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=44100:cl=mono","-t",str(total),"voice.mp3"],check=True)
print(total,round(total*30))
