import * as readline from 'node:readline';
import { App } from './app';

const app = new App(); // fresh in-memory state on every run
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: '$ ' });

console.log('Library Management. Type "help" for commands.');
rl.prompt();
rl.on('line', (line) => {
  for (const out of app.execute(line)) console.log(out);
  if (app.exited) rl.close();
  else rl.prompt();
});
rl.on('close', () => process.exit(0));
