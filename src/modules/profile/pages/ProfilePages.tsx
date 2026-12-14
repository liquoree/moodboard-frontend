import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Camera, LogOut, Pencil } from 'lucide-react';
import { mediaUrl } from '../../../shared/api/client.ts';
import { routes } from '../../../shared/config/routes.ts';
import { Alert, Button, ErrorState, Loading } from '../../../shared/ui';
import { useAuth } from '@/modules/auth';
import { profileApi } from '../api/profile.api.ts';
import { ProfileStats } from '../components/ProfileStats.tsx';
import { FeedView } from '@/modules/feed';
import { ProfileTabs } from '../components/ProfileTabs';
import s from './ManagementPage.module.scss';

export function ProfilePage() {
  const { username = '' } = useParams<{ username: string }>();
  const [searchParams] = useSearchParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const query = useQuery({ queryKey: ['profile', username], queryFn: () => profileApi.get(username) });

  if (query.isPending)
    return (
      <main className="page-shell">
        <Loading />
      </main>
    );
  if (query.isError)
    return (
      <main className="page-shell">
        <ErrorState error={query.error} />
      </main>
    );
  const profile = query.data;
  const mine = profile.id === user?.id;
  const tab = mine && searchParams.get('tab') === 'liked' ? 'liked' : 'posts';
  return (
    <main className="page-shell">
      <div className={s.profileHeader}>
        <div className={s.avatar}>
          {profile.avatar_url ? (
            <img src={mediaUrl(profile.avatar_url)} alt="Аватар" />
          ) : (
            profile.username[0]?.toUpperCase()
          )}
        </div>
        <div>
          <h1>@{profile.username}</h1>
          <p>{profile.bio || 'Пока нет описания профиля.'}</p>
        </div>
        {mine && (
          <div className={s.profileButtons} style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            <Link to={routes.editProfile}>
              <Button variant="outline" size="small">
                <Pencil size={15} />
                Редактировать
              </Button>
            </Link>
            <Button
              size="small"
              variant="ghost"
              onClick={() => {
                logout();
                void navigate(routes.home);
              }}
            >
              <LogOut size={15} />
              Выйти
            </Button>
          </div>
        )}
      </div>
      <ProfileStats stats={profile.stats} />
      {mine && <ProfileTabs username={profile.username} activeTab={tab} />}
      <div className={s.heading}>
        <div>
          <span className="page-eyebrow">{tab === 'liked' ? 'Ваше вдохновение' : 'Вдохновение автора'}</span>
          <h2 className="page-title">{tab === 'liked' ? 'Мне понравилось' : 'Публикации'}</h2>
        </div>
        {mine && tab === 'posts' && (
          <Link to={routes.myCards}>
            <Button variant="outline">Управление карточками</Button>
          </Link>
        )}
      </div>
      {tab === 'liked' ? <FeedView likedOnly /> : <FeedView authorId={profile.id} />}
    </main>
  );
}

export function ProfileEditPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const profile = useQuery({ queryKey: ['profile', 'me'], queryFn: profileApi.me });
  const [username, setUsername] = useState<string | null>(null);
  const [bio, setBio] = useState<string | null>(null);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [notice, setNotice] = useState('');
  const save = useMutation({
    mutationFn: () =>
      profileApi.update({ username: username ?? profile.data!.username, bio: bio ?? profile.data?.bio ?? null }),
    onSuccess: (updated) => {
      setNotice('Профиль обновлён.');
      void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
      void navigate(routes.profile(updated.username));
    },
  });
  const upload = useMutation({
    mutationFn: () => {
      if (!avatar) throw new Error('Выберите файл.');
      return profileApi.avatar(avatar);
    },
    onSuccess: () => {
      setNotice('Аватар обновлён.');
      setAvatar(null);
      void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  return (
    <main className="page-shell">
      <div className={s.heading}>
        <div>
          <span className="page-eyebrow">Твой аккаунт</span>
          <h1 className="page-title">Редактирование профиля</h1>
        </div>
      </div>
      {profile.isPending && <Loading />}
      {profile.isError && <ErrorState error={profile.error} />}
      {profile.isSuccess && (
        <div className={`${s.panel} ${s.editForm}`}>
          <div className={s.form}>
            <div className={s.avatarPicker}>
              <div className={s.avatar}>
                {profile.data.avatar_url ? (
                  <img src={mediaUrl(profile.data.avatar_url)} alt="Аватар" />
                ) : (
                  (user?.username[0]?.toUpperCase() ?? 'M')
                )}
              </div>
              <div>
                <label style={{ fontSize: 13, display: 'block', marginBottom: 8 }} htmlFor="avatar">
                  Новый аватар
                </label>
                <input
                  id="avatar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => setAvatar(event.target.files?.[0] ?? null)}
                />
              </div>
              <Button
                size="small"
                variant="outline"
                disabled={!avatar || upload.isPending}
                onClick={() => upload.mutate()}
              >
                <Camera size={15} />
                Загрузить
              </Button>
            </div>
            {upload.isError && <Alert>{upload.error.message}</Alert>}
            <div className={s.sep} />
            <form
              className={s.form}
              onSubmit={(event: FormEvent) => {
                event.preventDefault();
                save.mutate();
              }}
            >
              <label>
                Имя пользователя{' '}
                <input
                  className={s.search}
                  style={{ width: '100%', display: 'block', marginTop: 8, padding: 12 }}
                  required
                  minLength={3}
                  maxLength={30}
                  pattern="[A-Za-z0-9_]+"
                  value={username ?? profile.data.username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              </label>
              <label>
                О себе{' '}
                <textarea
                  style={{ width: '100%', padding: 12, marginTop: 8, border: '1px solid #e5ecf4', borderRadius: 10 }}
                  rows={5}
                  maxLength={500}
                  value={bio ?? profile.data.bio ?? ''}
                  onChange={(event) => setBio(event.target.value)}
                />
              </label>
              <label>
                Email{' '}
                <input
                  className={s.search}
                  style={{ width: '100%', display: 'block', marginTop: 8, padding: 12 }}
                  disabled
                  value={profile.data.email}
                />
              </label>
              {save.isError && <Alert>{save.error.message}</Alert>}
              {notice && <p role="status">{notice}</p>}
              <Button type="submit" disabled={save.isPending}>
                Сохранить изменения
              </Button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
