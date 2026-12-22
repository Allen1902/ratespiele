const aedes=require('/home/claude/dev/node_modules/aedes')();const http=require('http').createServer();
require('/home/claude/dev/node_modules/websocket-stream').createServer({server:http},aedes.handle);http.listen(8899);
