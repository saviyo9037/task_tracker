import api from '../../lib/api.js';

const titles = [
  'Review login form', 'Prepare demo slides', 'Update setup guide',
  'Check mobile layout', 'Plan weekly review', 'Test task filters',
  'Review pull request', 'Write release notes', 'Verify dashboard counts',
  'Schedule team demo',
];

export async function seed() {
  const params = { search: 'Demo - ', limit: 50 };
  const existing = new Set();
  let page = 1;
  do {
    const { data } = await api.get('/tasks', { params: { ...params, page } });
    data.data.forEach(task => existing.add(task.title));
    if (page >= data.meta.totalPages) break;
    page++;
  } while (true);

  let added = 0;
  const today = new Date();
  for (const [index, label] of titles.entries()) {
    const title = 'Demo - ' + label;
    if (existing.has(title)) continue;
    const date = new Date(today);
    date.setDate(today.getDate() + index + 1);
    await api.post('/tasks', {
      title,
      description: 'Sample task for dashboard testing',
      status: ['Pending', 'In Progress', 'Completed'][index % 3],
      priority: ['Low', 'Medium', 'High'][Math.floor(index / 3) % 3],
      dueDate: date.toLocaleDateString('sv-SE'),
    });
    added++;
  }
  return { added, skipped: titles.length - added };
}
