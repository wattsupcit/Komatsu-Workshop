import re
L = """N|[softly] Akala ni Jomar, tapos na ang mga sorpresa ni Mama. Hanggang may kumatok sa pinto nang gabing 'yon.
L|Magandang gabi po... Ako si Liza. Magkasama kami ni Rowena sa trabaho.
K|[excited] Tita, kilala mo si Mama? Kasama mo ba siya?
L|[softly] Hindi na, anak... Pero may ipinadala siya sa 'yo. Isang yakap. Ito.
N|Niyakap niya si Mika nang matagal. Pagkatapos, may inilabas siyang sobre mula sa bag. Selyado. May sulat-kamay ni Mama.
P|[weak] Liza, huwag ngayon. Pakiusap. Umuwi ka na muna.
L|Nangako ako, Dante. Ibibigay ko 'to pagkatapos ng libing.
N|Kinuha ni Papa ang sobre at mabilis na itinago sa likod niya. Pero nakita na ni Jomar.
J|[angry] Ano'ng tinatago n'yo, Pa? Sabi ni Mama, tanungin daw kita. Kaya nagtatanong ako.
P|Pagod ka na, anak. Bukas na natin pag-usapan.
J|Ilang bukas pa? Wala nang bukas si Mama!
N|[pause] Natahimik ang buong bahay. Kahit si Mika, hindi gumalaw. Dahan-dahang umupo si Papa, parang biglang tumanda ng sampung taon.
P|[sighs] May sakit ang Mama n'yo... Sa bato. Dalawang taon na.
J|Dalawang taon? [pause] Alam mo... at hinayaan mo siyang magtrabaho?
P|Pinauwi ko siya. Gabi-gabi ko siyang pinauuwi. Ayaw niya.
N|Si Liza ang nagpatuloy. Siya lang ang nakakita sa mga gabing hindi ikinuwento ni Rowena sa video call.
L|[softly] Magkasunod ang duty niya. Sa umaga, inaalagaan niya ang isang lola. Sa gabi, naglilinis pa siya ng opisina.
N|Namamaga na ang mga paa niya, pero suot pa rin niya ang sapatos. Nanginginig na ang kamay niya, pero nagbabalot pa rin siya ng regalo.
L|Sabi ko, magpagamot ka. Sabi niya, mahal ang gamot... mas mahal ang matrikula ni Jomar.
M|[tired] Liza, isang sahod pa. Para sa debut ni Mika. Pagkatapos no'n, uuwi na ako. Pangako.
N|Pero laging may isa pang sahod. Isa pang regalo. Isa pang taon na hindi niya alam kung aabutan pa niya.
L|Noong gabing tinawagan niya kayo, galing siya sa ospital. Kaya siya maputla.
N|[pause] Naalala ni Jomar ang sinabi niya. Huwag ka na lang umuwi. Sanay na kami. Parang bumalik ang bawat salita at sumakal sa kanya.
J|[weak] Hindi ko alam... Ma, hindi ko alam.
K|Kuya, bakit ka umiiyak? May nagawa ka bang mali?
N|Hindi makasagot si Jomar. Kinuha niya ang sobre sa nanginginig na kamay ni Papa. Sa harap, may nakasulat: Para kay Papa. Basahin kapag sinisisi ka na ng mga bata.
J|[softly] Basahin mo, Pa.
N|Binuksan ni Papa ang sobre. Pero hindi niya kayang basahin. Kaya si Jomar ang bumasa, at sa isip niya, boses ni Mama ang narinig niya.
M|[softly] Dante, kung binabasa nila 'to, galit sila sa 'yo. Patawad. Ako ang nagpasumpa sa 'yo na tumahimik. Mga anak, huwag ang Papa n'yo ang sisihin n'yo. Ibinenta niya ang lahat para lang mapauwi ako.
J|Ibinenta? [pause] Pa... nasaan ang motor mo? Nasaan ang lupa ni Lolo?
P|[weak] Wala na, anak. Huli na nang pumayag siyang magpagamot.
N|Doon lang naintindihan ni Jomar kung bakit laging naglalakad si Papa papuntang trabaho. May huling linya pa ang sulat.
M|May isa pang kahon, mga anak. Hindi ko na naipadala. Nasa taong hindi n'yo pa nakikilala.
N|[whispering] At biglang tumunog ang telepono ni Liza. Tumingin siya sa pangalan... at namutla."""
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
