import os,sys,mimetypes
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
html='''<body style="margin:0;background:#cdd5f2"><script type="importmap">{"imports":{"three":"https://p.test/three.js","three/addons/":"https://p.test/addons/"}}</script><script type="module">
import * as THREE from 'three';import {createFiguren} from 'https://p.test/figuren.js';
const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(360,430);document.body.appendChild(r.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,360/430,.1,100),g=new THREE.Group();sc.add(g);const f=createFiguren(THREE,g);let jetzt=0;
window.bild=async(id,m,sek)=>{f.build(id);f.setMood(m);let nah=0;const schritt=()=>{const v=f.sicht(nah);cam.position.set(v.x,v.y,v.weit);cam.lookAt(v.x,v.blick,0);jetzt+=33.33;nah=f.update(jetzt,cam.position)};
schritt();await new Promise(ok=>setTimeout(ok,id==='lehr'&&!window.g1?2500:0));window.g1=1;f.setMood(m);for(let i=0;i<=sek*30;i++)schritt();if(window.gesicht){cam.position.set(window.kx||0,3,1.5);const h=f.sicht(1);cam.position.set(h.x,h.blick+.25,1.35);cam.lookAt(h.x,h.blick+.2,0)}
r.render(sc,cam);return r.domElement.toDataURL()};window.fertig=true;</script>'''
def serve(route):
    u=route.request.url.split('p.test/')[1]
    if u=='x':return route.fulfill(body=html,content_type='text/html; charset=utf-8')
    u=u.split('?')[0]
    path='dev/node_modules/three/build/three.module.js' if u=='three.js' else 'dev/node_modules/three/examples/jsm/'+u[7:] if u.startswith('addons/') else 'ratespiele/'+u
    route.fulfill(path=path,content_type='text/javascript')
import base64,io
moods=sys.argv[1].split(',');zeit=float(sys.argv[2])
with sync_playwright() as p:
    zoom=len(sys.argv)>3
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':360,'height':430})
    errs=[];g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    g.route('https://p.test/**',serve);g.goto('https://p.test/x');g.wait_for_function('window.fertig',timeout=20000)
    if zoom:g.evaluate('window.gesicht=1')
    C=Image.new('RGB',(360*len(moods),430),'#cdd5f2')
    for y,i in enumerate(['lehr']):
        for x,m in enumerate(moods):
            d=g.evaluate(f"bild('{i}','{m}',{zeit})");im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
            C.paste(im,(x*360,y*430),im)
    C.save('/tmp/fig.png');print(errs)
    b.close()
