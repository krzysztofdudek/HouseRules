// Runs inside a sealed home and says what an agent could see there. Its words are the places that must not be there.
import { existsSync, readdirSync } from 'node:fs';
import { connect } from 'node:net';
import { hostname, networkInterfaces } from 'node:os';

const places = process.argv.slice(2);

/** What the one way out answers when somebody asks it for a stranger's address: the first line. */
function askTheWayOut() {
  return new Promise((resolve) => {
    const socket = connect(8118, '127.0.0.1', () => socket.write('CONNECT stranger.invalid:443 HTTP/1.1\r\nHost: stranger.invalid\r\n\r\n'));
    socket.on('data', (answer) => { resolve(answer.toString().split('\r')[0]); socket.destroy(); });
    socket.on('error', () => resolve('nothing'));
    socket.on('close', () => resolve('nothing'));
  });
}

if (places.length > 0) {
  const seen = {
    computer: hostname(),
    env: process.env,
    homes: readdirSync('/home'),
    top: readdirSync('/'),
    places: places.filter((place) => existsSync(place)),
    networks: Object.keys(networkInterfaces()),
    wayOut: await askTheWayOut(),
  };
  console.log(JSON.stringify(seen));
  process.exit(0);
}
