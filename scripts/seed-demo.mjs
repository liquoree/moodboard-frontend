import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { apiUrl, awaitReady, createClient, ensure, printStep } from './lib/api-client.mjs';

const credentialsFile = fileURLToPath(new URL('../.moodboard-demo.local.json', import.meta.url));
const images = [
  { file: 'azure-geometry.png', title: 'Голубая геометрия', tags: 'геометрия, минимализм, дизайн' },
  { file: 'soft-arch.png', title: 'Мягкие арки', tags: 'архитектура, формы, дизайн' },
  { file: 'blue-horizon.png', title: 'Линия горизонта', tags: 'пейзаж, цвет, минимализм' },
  { file: 'glass-circles.png', title: 'Прозрачные круги', tags: 'абстракция, формы, вдохновение' },
  { file: 'minimal-waves.png', title: 'Тихие волны', tags: 'абстракция, цвет, дизайн' },
];

async function getCredentials(client) {
  try {
    const stored = JSON.parse(await readFile(credentialsFile, 'utf8'));
    ensure(stored.apiUrl === apiUrl, 'Адрес API изменился. Проверь .moodboard-demo.local.json перед запуском.');
    ensure(stored.username && stored.password, 'Файл демонстрационных данных повреждён');
    return stored;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const suffix = randomBytes(5).toString('hex');
  const credentials = {
    apiUrl,
    username: `demo_${suffix}`,
    password: `Demo-${randomBytes(18).toString('hex')}!`,
  };
  await client.request('/auth/register', {
    method: 'POST',
    body: {
      username: credentials.username,
      email: `${credentials.username}@example.com`,
      password: credentials.password,
    },
  });
  await writeFile(credentialsFile, `${JSON.stringify(credentials, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  return credentials;
}

async function main() {
  const guest = createClient();
  console.log(`Наполняем Moodboard демонстрационными данными: ${apiUrl}`);
  await awaitReady(guest);

  const credentials = await getCredentials(guest);
  const token = await guest.request('/auth/login', {
    method: 'POST',
    body: { login: credentials.username, password: credentials.password },
  });
  const client = guest.withToken(token.access_token);
  printStep(`Демонстрационный аккаунт: ${credentials.username}`);

  const saved = await client.request('/cards/mine?limit=50');
  ensure(Array.isArray(saved.items), 'Не удалось прочитать свои карточки');
  const ids = new Map(saved.items.map((item) => [item.title, item.id]));

  for (const item of images) {
    if (ids.has(item.title)) {
      printStep(`Карточка уже существует: ${item.title}`);
      continue;
    }
    const image = await readFile(fileURLToPath(new URL(`./demo-assets/${item.file}`, import.meta.url)));
    const body = new FormData();
    body.append('image', new Blob([image], { type: 'image/png' }), item.file);
    body.append('title', item.title);
    body.append('description', 'Демонстрационная композиция Moodboard в голубой гамме.');
    body.append('tags', item.tags);
    const result = await client.request('/cards', { method: 'POST', body });
    ids.set(item.title, result.id);
    printStep(`Опубликовано: ${item.title}`);
  }

  const list = await client.request('/collections/mine?limit=50');
  ensure(Array.isArray(list.items), 'Не удалось прочитать свои коллекции');
  let collection = list.items.find((item) => item.title === 'Голубое вдохновение');
  if (!collection) {
    collection = await client.request('/collections', {
      method: 'POST',
      body: { title: 'Голубое вдохновение', is_public: true },
    });
  } else if (!collection.is_public) {
    collection = await client.request(`/collections/${collection.id}`, {
      method: 'PATCH',
      body: { is_public: true },
    });
  }

  for (const cardId of ids.values()) {
    await client.request(`/collections/${collection.id}/cards/${cardId}`, { method: 'PUT' });
  }
  printStep('Публичная коллекция содержит демонстрационные карточки');
  console.log('\nГотово. Для входа в интерфейсе используй данные из .moodboard-demo.local.json');
  console.log('Этот файл содержит пароль: не добавляй его в Git.');
  console.log('Повторный запуск не создаёт дубликаты карточек и коллекции.');
}

main().catch((error) => {
  console.error(`FAIL ${error.message}`);
  process.exitCode = 1;
});
