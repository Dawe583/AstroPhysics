import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(new URL('../package.json', import.meta.url));
const { createServer } = await import(require.resolve('vite'));
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { addDays, format, startOfWeek } = require('date-fns');
const server = await createServer({ root: projectRoot, server: { middlewareMode: true }, appType: 'custom' });
try {
  const { WeeklyReview } = await server.ssrLoadModule('/src/components/planner/WeeklyReview.tsx');
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  const due = (offset) => format(addDays(start, offset), 'yyyy-MM-dd');
  const task = (id, offset, done = false) => ({ id, title: id, priority: 'medium', done, ...(offset === null ? {} : { due: due(offset) }) });
  const render = (tasks) => renderToStaticMarkup(React.createElement(WeeklyReview, { tasks }));
  const empty = render([]);
  assert.match(empty, /role="status"/);
  assert.match(empty, /Pro tento týden nemáš úkoly/);
  assert.match(empty, /<label[^>]*>Den v týdnu<input type="date"/);
  assert.match(empty, /<summary[^>]*>Otázky k zamyšlení/);
  const populated = render([task('MONDAY', 0, true), task('SUNDAY', 6), task('BEFORE', -1), task('AFTER', 7), task('UNDATED', null)]);
  assert.match(populated, /Splněno: 1 z 2 · Otevřené: 1/);
  assert.match(populated, /MONDAY/);
  assert.match(populated, /SUNDAY/);
  for (const excluded of ['BEFORE', 'AFTER', 'UNDATED']) assert.ok(!populated.includes(excluded));
  assert.match(populated, /datum dokončení neevidujeme/);
  assert.match(render([task('DONE', 2, true)]), /Splněno: 1 z 1 · Otevřené: 0/);
  assert.match(render([task('OPEN', 2)]), /Splněno: 0 z 1 · Otevřené: 1/);
  console.log('PASS: weekly due-date boundaries, current completion counts, undated exclusion, empty state, native input label, reflection disclosure.');
} finally {
  await server.close();
}
