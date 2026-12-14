import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { apiUrl, awaitReady, createClient, ensure, printStep } from './lib/api-client.mjs';

const imagePath = fileURLToPath(new URL('./demo-assets/azure-geometry.png', import.meta.url));
const suffix = randomBytes(5).toString('hex');
const username = `smoke_${suffix}`;
const password = `Tmp-${randomBytes(18).toString('hex')}!`;

async function expectStatus(task, status, description) {
  try {
    await task();
  } catch (error) {
    if (error.status === status) return;
    throw error;
  }
  throw new Error(`${description}: ожидали HTTP ${status}, но запрос прошёл успешно`);
}

async function main() {
  if (!process.argv.includes('--confirm-writes')) {
    throw new Error('Проверка создаёт временного пользователя. Запускай с --confirm-writes.');
  }

  const client = createClient();
  const created = { cardId: null, collectionId: null };
  let authenticated = null;
  let completed = false;

  console.log(`Интеграционный тест Moodboard: ${apiUrl}`);
  console.log('Данные пользователя, созданного тестом, останутся в БД. Карточку и коллекцию удалим.');

  try {
    await awaitReady(client);
    printStep('API готов');

    const registered = await client.request('/auth/register', {
      method: 'POST',
      body: { username, email: `${username}@example.com`, password },
    });
    ensure(registered.id && registered.username === username, 'Регистрация: неверный ответ');
    printStep('Регистрация');

    const tokens = await client.request('/auth/login', {
      method: 'POST',
      body: { login: username, password },
    });
    ensure(typeof tokens.access_token === 'string', 'Вход: отсутствует access_token');
    authenticated = client.withToken(tokens.access_token);
    const me = await authenticated.request('/auth/me');
    ensure(me.id === registered.id, '/auth/me: неверный пользователь');
    printStep('Вход и текущий пользователь');

    const avatarForm = new FormData();
    avatarForm.append('image', new Blob([await readFile(imagePath)], { type: 'image/png' }), 'avatar.png');
    const profile = await authenticated.request('/users/me/avatar', { method: 'PUT', body: avatarForm });
    ensure(profile.avatar_url, 'Аватар: отсутствует avatar_url');
    printStep('Загрузка аватара');

    const cardForm = new FormData();
    cardForm.append('image', new Blob([await readFile(imagePath)], { type: 'image/png' }), 'test.png');
    cardForm.append('title', `Интеграционная проверка ${suffix}`);
    cardForm.append('description', 'Временная карточка для тестирования');
    cardForm.append('tags', `smoketest_${suffix}, минимализм`);
    cardForm.append('crop_x', '10');
    cardForm.append('crop_y', '10');
    cardForm.append('crop_width', '480');
    cardForm.append('crop_height', '480');
    const card = await authenticated.request('/cards', { method: 'POST', body: cardForm });
    created.cardId = card.id;
    ensure(card.width === 480 && card.height === 480, 'Кроп изображения не применён');
    printStep('Публикация изображения с кропом');

    const mediaResponse = await fetch(new URL(card.preview_url, apiUrl));
    ensure(
      mediaResponse.ok && mediaResponse.headers.get('content-type')?.startsWith('image/'),
      'Превью изображения недоступно',
    );
    printStep('Раздача изображений');

    const cardDetails = await client.request(`/cards/${card.id}`);
    ensure(cardDetails.id === card.id, 'GET /cards/{id} вернул другую карточку');
    const tags = await client.request(`/tags/${encodeURIComponent(`smoketest_${suffix}`)}/cards`);
    ensure(
      tags.items.some((item) => item.id === card.id),
      'Карточка не найдена по тегу',
    );
    printStep('Просмотр карточки и поиск по тегу');

    const liked = await authenticated.request(`/cards/${card.id}/like`, { method: 'PUT' });
    ensure(liked.liked === true && liked.likes_count >= 1, 'Лайк не установлен');
    const unliked = await authenticated.request(`/cards/${card.id}/like`, { method: 'DELETE' });
    ensure(unliked.liked === false, 'Лайк не снят');
    printStep('Лайки');

    const collection = await authenticated.request('/collections', {
      method: 'POST',
      body: { title: `Временная коллекция ${suffix}`, is_public: false },
    });
    created.collectionId = collection.id;
    await expectStatus(
      () => client.request(`/collections/${collection.id}`),
      404,
      'Приватная коллекция должна быть скрыта от гостя',
    );
    await authenticated.request(`/collections/${collection.id}/cards/${card.id}`, { method: 'PUT' });
    const inside = await authenticated.request(`/collections/${collection.id}/cards`);
    ensure(
      inside.items.some((item) => item.id === card.id),
      'Карточка не добавлена в коллекцию',
    );
    await authenticated.request(`/collections/${collection.id}`, {
      method: 'PATCH',
      body: { is_public: true },
    });
    const publicCollection = await client.request(`/collections/${collection.id}`);
    ensure(publicCollection.is_public, 'Коллекция не стала публичной');
    printStep('Приватность коллекций, сохранение карточки, публикация');

    const edited = await authenticated.request(`/cards/${card.id}`, {
      method: 'PATCH',
      body: { title: 'Проверенная карточка', tags: [`smoketest_${suffix}`] },
    });
    ensure(edited.title === 'Проверенная карточка', 'Редактирование карточки не сработало');
    const publicProfile = await client.request(`/users/${username}`);
    ensure(
      publicProfile.username === username && publicProfile.stats.cards_count >= 1,
      'Профиль автора не показывает публикации',
    );
    printStep('Редактирование карточки и профиль');

    completed = true;
  } finally {
    if (authenticated) {
      if (created.collectionId) {
        try {
          await authenticated.request(`/collections/${created.collectionId}`, { method: 'DELETE' });
          printStep('Очистка: коллекция удалена');
        } catch (error) {
          console.error(`WARN Не удалось удалить тестовую коллекцию: ${error.message}`);
          completed = false;
        }
      }
      if (created.cardId) {
        try {
          await authenticated.request(`/cards/${created.cardId}`, { method: 'DELETE' });
          printStep('Очистка: карточка удалена');
        } catch (error) {
          console.error(`WARN Не удалось удалить тестовую карточку: ${error.message}`);
          completed = false;
        }
      }
    }
  }

  ensure(completed, 'Интеграционный тест не завершился успешно');
  console.log('Готово: функциональный сценарий работает. В базе остался только тестовый пользователь.');
}

main().catch((error) => {
  console.error(`FAIL ${error.message}`);
  process.exitCode = 1;
});
