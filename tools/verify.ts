// 変更を終える前の確認。全部を並べて動かし、失敗したものの出力だけを見せる。
//   npm run verify
import { spawn } from 'node:child_process';

const jobs = {
  整形: 'npm run format:check',
  検査: 'npm run lint',
  型: 'npm run typecheck',
  試験: 'vitest run',
  ビルド: 'astro build',
};

const started = performance.now();
const failed = await Promise.all(
  Object.entries(jobs).map(async ([name, command]) => {
    const job = spawn(command, { shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    for (const stream of [job.stdout, job.stderr]) stream.on('data', (text) => (output += text));
    const code = await new Promise((done) => job.on('close', done));
    if (code === 0) return false;
    console.log(`\n── ${name}（${command}）\n${output.trim()}`);
    return true;
  }),
);
const seconds = Math.round((performance.now() - started) / 1000);
const names = Object.keys(jobs).filter((_, i) => failed[i]);
console.log(names.length ? `\n失敗：${names.join('、')}（${seconds}秒）` : `すべて通りました（${seconds}秒）`);
if (names.length) process.exitCode = 1;
