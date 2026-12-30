import re
L = """N|[softly] Akala ni Jomar, tapos na ang mga sorpresa ni Mama. Hanggang may kumatok sa pinto.
L|Ako si Liza. Magkasama kami ni Rowena sa trabaho.
K|[excited] Tita, kilala mo si Mama?
L|[softly] Oo, anak. May ipinadala siyang yakap para sa 'yo.
N|Pagkatapos, may inilabas si Liza na sobre. May sulat-kamay ni Mama.
P|[weak] Liza, huwag ngayon. Pakiusap.
N|Itinago ni Papa ang sobre sa likod niya. Pero nakita na ni Jomar.
J|[angry] Ano'ng tinatago n'yo, Pa? Sabi ni Mama, tanungin daw kita.
P|[sighs] May sakit ang Mama n'yo... Sa bato. Dalawang taon na.
J|Alam mo... at hinayaan mo siyang magtrabaho?
P|Pinauwi ko siya. Ayaw niya.
L|[softly] Dalawa ang trabaho niya. Sabi ko, magpagamot ka. Sabi niya, mas mahal ang matrikula ni Jomar.
M|[tired] Isang sahod pa, Liza. Para sa debut ni Mika. Tapos uuwi na ako.
L|Noong gabing tinawagan niya kayo, galing siya sa ospital.
N|Naalala ni Jomar ang sinabi niya. Huwag ka na lang umuwi.
J|[weak] Hindi ko alam... Ma, hindi ko alam.
N|Kinuha niya ang sobre. Para kay Papa. Basahin kapag sinisisi ka na ng mga bata.
M|[softly] Mga anak, huwag ang Papa n'yo ang sisihin n'yo. Ako ang nagpasumpa sa kanya na tumahimik. Ibinenta niya ang lahat para lang mapauwi ako.
J|Pa... nasaan ang motor mo? Nasaan ang lupa ni Lolo?
P|[weak] Wala na, anak. Huli na nang pumayag siya.
N|May huling linya pa ang sulat.
M|May isa pang kahon, mga anak. Nasa taong hindi n'yo pa nakikilala.
N|[whispering] Biglang tumunog ang telepono ni Liza. Tumingin siya sa pangalan... at namutla."""
rows = [l.split('|', 1) for l in L.split('\n')]
who = [('N','Narrator (female or male, use the same voice as Part 1)'),('J','Jomar (male)'),('K','Mika (female child)'),('P','Papa (male)'),('M','Mama (female)'),('L','Tita Liza (female, new voice)')]
clean = lambda t: re.sub(r'\[[^\]]*\]\s*', '', t)
# inside a turn use "..." not [pause]; [pause] only separates that voice's turns
fix = lambda t: re.sub(r'^\[pause\] ', '', t).replace(' [pause]', '...').replace('?...', '?')
rows = [[w, fix(t)] for w, t in rows]
open('script.txt','w').write('\n'.join(clean(t) for _,t in rows)+'\n')
open('script_lines.txt','w').write('\n'.join(w+'|'+t for w,t in rows)+'\n')
out = []
for i,(k,n) in enumerate(who):
    out.append(f'Box {i+1}: {n}\n' + '\n[pause]\n'.join(t for w,t in rows if w==k))
open('script_tagged.txt','w').write('\n\n'.join(out)+'\n')
print(len(clean(' '.join(t for _,t in rows)).split()), 'words')
