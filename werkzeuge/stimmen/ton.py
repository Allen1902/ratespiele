import numpy as np,librosa,sys,json;sys.path.insert(0,'/tmp/tts')
from super import *
W=[('Was macht eine Wolke, wenn sie Juckreiz hat?','Sie fliegt zum Wolkenkratzer.'),('Chuck Norris hat einmal einen Bumerang geworfen.','Der traut sich bis heute nicht zurück.'),('Es klingelt. Vor der Tür sitzt eine Schnecke. Der Mann wirft sie in hohem Bogen in den Garten. Zwei Jahre später klingelt es wieder.','Da sitzt die Schnecke und sagt: Was sollte das denn gerade?')]
def mel(y,sr):
    y=librosa.resample(np.array(y,np.float32),orig_sr=sr,target_sr=16000)
    f,v,_=librosa.pyin(y,fmin=80,fmax=500,sr=16000,frame_length=1024,hop_length=320);f=f[v]
    return round(float(np.median(f))),round(float(np.std(12*np.log2(f/np.median(f)))),2),round(len(y)/16000,1)
if __name__=='__main__':
    n=int(sys.argv[1]);t=lade(2)
    for sid in range(n,10,2):
        for sp in (1.0,):
            print(sid,sp,[mel((a:=sprich(t,x,sid,sp,12)).samples,a.sample_rate) for x in (W[0][0],W[0][1],W[1][0],W[2][0],W[2][0])],flush=True)
    if n==0:
        p=json.load(open('/home/user/ratespiele/voices/witze_l.json'));import subprocess,base64
        for x in (W[0][0],W[0][1],W[1][0],W[2][0]):
            y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-ar','16000','-f','f32le','pipe:1'],input=base64.b64decode(p[x]),capture_output=True).stdout,np.float32);print('kerstin',mel(y,16000))
