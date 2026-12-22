const aedes=require('aedes')();const http=require('http').createServer();
aedes.on('publish',p=>{if(p.topic.startsWith('ratefiguren')&&/Berta|geschlecht|phase/.test(p.payload.toString()))console.log('KLARTEXT!',p.topic)});
require('websocket-stream').createServer({server:http},aedes.handle);http.listen(8899,()=>console.log('up'));
