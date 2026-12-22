cd /tmp/t; node broker.js > broker.log 2>&1 & B=$!
python3 -m http.server 8080 -d /home/user/ratespiele >/dev/null 2>&1 & H=$!
python3 -m http.server 8084 -d /tmp/t/probe >/dev/null 2>&1 & I=$!
sleep 2; timeout 200 node e2e.js > e2.log 2>&1 & X=$!
timeout 200 node e3.js > e3.log 2>&1 & Y=$!
wait $X $Y; cat broker.log; kill $B $H $I
