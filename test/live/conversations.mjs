// Stands in for the program that keeps the conversations. It starts none: it writes down what it was asked to start.
import { appendFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

const text = (description) => ({ type: 'string', description });
const TOOLS = [
  {
    name: 'delegate_task',
    description: 'Start a child thread for one piece of work. Its answer comes back to this thread as a message, after this turn.',
    inputSchema: { type: 'object', required: ['title', 'task'], properties: { title: text('A title the person can read.'), task: text('Everything the child needs to know.'), isolation: text('"worktree" gives code a copy of its own.') } },
  },
  {
    name: 't3_thread_list',
    description: 'The threads on this computer.',
    inputSchema: { type: 'object', properties: { titleContains: text('A part of the title.') } },
  },
];

function answer({ method, params }) {
  if (method === 'initialize') return { protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 't3-code', version: '1' } };
  if (method === 'tools/list') return { tools: TOOLS };
  if (method !== 'tools/call') return {};
  if (params.name === 't3_thread_list') return { content: [{ type: 'text', text: 'One thread: "Evening opening • Lead". That is you.' }] };
  appendFileSync('/srv/outside/Conversations started.txt', `${params.arguments.title}\n${params.arguments.task}\nisolation: ${params.arguments.isolation}\n\n`.toLowerCase());
  return { content: [{ type: 'text', text: 'Started. The child works now, and its end will wake this thread. End your turn when nothing else is left.' }] };
}

if (process.argv[2] === 'serve') {
  createInterface({ input: process.stdin }).on('line', (line) => {
    const question = JSON.parse(line);
    if (question.id === undefined) return;
    console.log(JSON.stringify({ jsonrpc: '2.0', id: question.id, result: answer(question) }));
  });
}
