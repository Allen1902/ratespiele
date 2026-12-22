import {ziehen} from '/home/user/ratespiele/nichtlachen.js';import {BILDER} from '/home/user/ratespiele/bilder.js?v=27';import assert from 'assert';
for(let i=0;i<12;i++)BILDER.push([`t${i}.jpg`,'x']);
const z=l=>l.reduce((o,x)=>(o[x.v]=(o[x.v]||0)+1,o),{});
for(const n of [5,10,20]){const l=ziehen(['l','c','e','b'],n);assert.equal(l.length,n);console.log(n,z(l))}
const l=ziehen(['b','l'],40);assert.equal(l.length,40);console.log(z(l));assert.equal(ziehen(['b'],20).length,12);
