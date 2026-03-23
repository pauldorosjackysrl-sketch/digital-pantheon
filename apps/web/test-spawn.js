const { spawnAgent } = require('./lib/openclaw.ts');

async function test() {
  const result = await spawnAgent('apollo', 'Test task');
  console.log('Spawn result:', result);
}

test();
