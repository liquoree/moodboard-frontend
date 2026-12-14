import { apiUrl, awaitReady, createClient, ensure, printStep, verifyPage } from './lib/api-client.mjs';

async function main() {
  const client = createClient();
  console.log(`Проверяем Moodboard API: ${apiUrl}`);

  await awaitReady(client);
  printStep('PostgreSQL и API готовы');

  const live = await client.request('/health/live');
  ensure(live?.status === 'ok', '/health/live не вернул status=ok');
  printStep('/health/live');

  const cards = verifyPage(await client.request('/cards?limit=5'), '/cards');
  ensure('next_cursor' in cards, '/cards: отсутствует next_cursor');
  printStep(`/cards (${cards.items.length} карточек)`);

  const tags = await client.request('/tags?limit=5');
  ensure(Array.isArray(tags), '/tags: ожидался массив');
  printStep(`/tags (${tags.length} тегов)`);

  const collections = verifyPage(await client.request('/collections?limit=5'), '/collections');
  ensure(typeof collections.total === 'number', '/collections: отсутствует total');
  printStep(`/collections (${collections.total} публичных коллекций)`);

  console.log('Готово: публичные API-маршруты доступны.');
}

main().catch((error) => {
  console.error(`FAIL ${error.message}`);
  process.exitCode = 1;
});
