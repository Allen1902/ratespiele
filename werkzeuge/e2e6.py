from playwright.sync_api import sync_playwright
import mimetypes,os
N='/home/claude/dev/node_modules/'
MOCK='''class Ev{constructor(){this.h={}}on(e,f){this.h[e]=f}emit(e,a){this.h[e]&&this.h[e](a)}}
const bc=new BroadcastChannel('p');const all={};
class Conn extends Ev{constructor(me,o){super();this.me=me;this.peer=o;this.open=true;all[me+o]=this}send(d){bc.postMessage({to:this.peer,from:this.me,d})}}
window.Peer=class extends Ev{constructor(id){super();this.id=id||'c'+Math.random().toString(36).slice(2);setTimeout(()=>this.emit('open'))
 bc.addEventListener('message',({data:m})=>{if(m.to!==this.id)return;if(m.syn){const c=new Conn(this.id,m.from);this.emit('connection',c);bc.postMessage({to:m.from,from:this.id,ack:1})}
 else if(m.ack)all[this.id+m.from].emit('open');else all[this.id+m.from].emit('data',m.d)})}
 connect(o){const c=new Conn(this.id,o);setTimeout(()=>bc.postMessage({to:o,from:this.id,syn:1}),50);return c}}'''
def serve(r):
    u=r.request.url.split('?')[0]
    if 'mqtt@' in u: path=N+'mqtt/dist/mqtt.min.js'
    elif 'qrcode' in u: path=N+'qrcode-generator/qrcode.js'
    elif 'mind-ar' in u: path=N+'mind-ar/dist/'+u.split('/dist/')[1]
    elif 'three@' in u: path=N+'three/'+u.split('three@0.160.0/')[1]
    else: path='/home/claude/ratespiele/'+(u.split('p.test/')[1] or 'index.html')
    if not os.path.exists(path): print('missing',u); return r.fulfill(status=404)
    r.fulfill(path=path,content_type='text/html' if path.endswith('html') else mimetypes.guess_type(path)[0] or 'application/octet-stream',headers={'access-control-allow-origin':'*'})
with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessChecks,BlockInsecurePrivateNetworkRequests','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture=/tmp/cam.y4m','--autoplay-policy=no-user-gesture-required'])
    def neu():
        x=b.new_context(viewport={'width':390,'height':844},permissions=['camera']);x.route('**/*',serve);x.add_init_script("window.TEST_SERVER=['ws://127.0.0.1:8899']");return x
    ctx,ctx2=neu(),neu()
    errs=[]
    def page(url,x=None):
        g=(x or ctx).new_page();g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:m.type=='error' and errs.append(m.text));g.on('dialog',lambda d:(errs.append(d.message),d.accept()));g.goto(url);return g
    h=page('https://p.test/index.html');h.evaluate("setInterval(()=>dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:45,gamma:0})),50)");h.fill('#name','Allen');h.click('#allein');h.select_option('#figur','lehr');h.wait_for_selector('#los:visible');h.screenshot(path='/tmp/a.png')
    h.click('#los');h.wait_for_timeout(22000);h.screenshot(path='/tmp/b.png');print('allein:',h.inner_text('#runde'),'|',h.inner_text('#meldung'),'|',h.is_enabled('#buzz'));h.close()
    h=page('https://p.test/index.html');h.fill('#name','Allen');h.click('#host');h.wait_for_selector('#qr svg');link=h.inner_text('#link')
    c=page(link,ctx2);c.screenshot(path='/tmp/c0.png');c.fill('#name','Tom');c.click('#join');c.wait_for_selector('#s-spiel:visible');c.wait_for_timeout(3000);h.wait_for_timeout(1000);print('Gastgeber sieht:',h.inner_text('#liste'));c.screenshot(path='/tmp/c.png')
    h.bring_to_front();h.click('#los');h.wait_for_timeout(14000);h.wait_for_timeout(8000);c.bring_to_front();c.wait_for_timeout(1500);print('Mitspieler:',c.inner_text('#runde'),c.is_enabled('#buzz'));c.click('#buzz');h.wait_for_timeout(1000);print(h.inner_text('#bubble'));print(errs)
    b.close()
from PIL import Image
ims=[Image.open(f'/tmp/{n}.png').convert('RGB') for n in ['a','b','c0','c']]
C=Image.new('RGB',(1590,844),'gray')
for k,i in enumerate(ims):C.paste(i,(k*400,0))
C.save('/tmp/all.png')
