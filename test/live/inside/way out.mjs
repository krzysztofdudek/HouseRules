// Runs inside a sealed home, before the agent program: it leads 127.0.0.1:8118 to the socket that stands for the way out.
import { spawn } from 'node:child_process';
import { connect, createServer } from 'node:net';

const [program, ...words] = process.argv.slice(2);
const leave = createServer((inner) => {
  const outer = connect('/run/way out');
  inner.on('error', () => outer.destroy());
  outer.on('error', () => inner.destroy());
  inner.pipe(outer).pipe(inner);
});

if (program) {
  leave.listen(8118, '127.0.0.1', () => {
    const child = spawn(program, words, { stdio: 'inherit' });
    child.on('error', (error) => { console.error(error.message); process.exit(127); });
    child.on('close', (exit) => process.exit(exit ?? 1));
  });
}
