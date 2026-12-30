import sys,numpy as np,sherpa_onnx
sys.path.insert(0,'Komatsu-Workshop/tools'); import dialogue as d
D='sherpa-onnx-whisper-small/'
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'small-encoder.int8.onnx',decoder=D+'small-decoder.int8.onnx',tokens=D+'small-tokens.txt',language='tl',task='transcribe',num_threads=1)
x=d.load(sys.argv[1]); h=441
loud=np.array([np.sqrt(np.mean(x[i:i+h]**2))>0.0056 for i in range(0,len(x)-h+1,h)])
i=np.flatnonzero(loud)
gaps=[((a+1)/100,b/100) for a,b in zip(i,i[1:]) if b-a-1>=35]
S=[i[0]/100]+[g[1] for g in gaps]; E=[g[0] for g in gaps]+[(i[-1]+1)/100]
for k,(s,e) in enumerate(zip(S,E)):
    c=x[int(max(0,s-0.1)*44100):int((e+0.15)*44100)]
    st=r.create_stream(); st.accept_waveform(44100,c); r.decode_stream(st)
    print(k,f"{s:.2f}-{e:.2f}",st.result.text.strip(),flush=True)
