import { useEffect, useState, type FormEvent } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ImagePlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { cardManageApi } from '@/modules/cards';
import { tagApi } from '@/modules/tags';
import { collectionApi } from '@/modules/collections';
import { routes } from '@/shared/config/routes';
import { Alert, Button, Field } from '@/shared/ui';
import { TagSuggestions } from '../components/TagSuggestions';
import s from './ManagementPage.module.scss';

export function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [collectionId, setCollectionId] = useState('');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(4 / 3);
  const [area, setArea] = useState<Area | null>(null);
  const [notice, setNotice] = useState('');
  const [publishedId, setPublishedId] = useState('');
  const existingTags = useQuery({ queryKey: ['tags', 'upload'], queryFn: () => tagApi.list('', 100) });
  const collections = useQuery({ queryKey: ['collections', 'mine'], queryFn: () => collectionApi.mine() });

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const publish = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('Сначала выберите изображение.');
      const body = new FormData();
      body.append('image', file);
      body.append('title', title.trim());
      body.append('description', description.trim());
      body.append('tags', tags);
      if (area) {
        body.append('crop_x', String(Math.max(0, Math.round(area.x))));
        body.append('crop_y', String(Math.max(0, Math.round(area.y))));
        body.append('crop_width', String(Math.max(1, Math.round(area.width))));
        body.append('crop_height', String(Math.max(1, Math.round(area.height))));
      }
      const card = await cardManageApi.create(body);
      if (collectionId) {
        try {
          await collectionApi.saveCard(collectionId, card.id);
        } catch {
          return { card, warning: 'Карточка опубликована, но не удалось добавить её в коллекцию.' };
        }
      }
      return { card, warning: '' };
    },
    onSuccess: ({ card, warning }) => {
      if (warning) {
        setNotice(warning);
        setPublishedId(card.id);
      } else void navigate(routes.card(card.id));
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    publish.mutate();
  };
  const lastTag = tags.split(',').at(-1)?.trim().toLowerCase() || '';
  const chosen = new Set(tags.split(',').map((item) => item.trim().toLowerCase()));
  const suggestions =
    existingTags.data?.filter((item) => lastTag && item.name.includes(lastTag) && !chosen.has(item.name)).slice(0, 5) ??
    [];

  return (
    <main className="page-shell">
      <div className={s.heading}>
        <div className={s.headingTitle}>
          <span className="page-eyebrow">Пополнить библиотеку</span>
          <h1 className="page-title">Загрузить изображение</h1>
          <p className="page-description">Добавь изображение, настрой кадрирование и расскажи о своей идее.</p>
        </div>
      </div>
      <form className={s.uploadGrid} onSubmit={submit}>
        <section className={s.panel}>
          {!file || !preview ? (
            <label className={s.dropzone}>
              <span className={s.dropInner}>
                <ImagePlus size={48} />
                <strong>Выбери фото</strong>
                <p>JPEG, PNG или WebP · не более 12 МБ</p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  onChange={(event) => {
                    setFile(event.target.files?.[0] ?? null);
                    setArea(null);
                  }}
                />
              </span>
            </label>
          ) : (
            <>
              <div className={s.cropView}>
                <Cropper
                  image={preview}
                  crop={crop}
                  zoom={zoom}
                  aspect={aspect}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_unused, pixels) => setArea(pixels)}
                />
              </div>
              <div className={s.cropControls}>
                <label>
                  Масштаб{' '}
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.01"
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                  />
                </label>
                <label>
                  Формат{' '}
                  <select value={aspect} onChange={(event) => setAspect(Number(event.target.value))}>
                    <option value={4 / 3}>4:3</option>
                    <option value={1}>1:1</option>
                    <option value={3 / 4}>3:4</option>
                    <option value={16 / 9}>16:9</option>
                  </select>
                </label>
                <Button
                  type="button"
                  size="small"
                  variant="outline"
                  onClick={() => {
                    setFile(null);
                    setPreview('');
                    setArea(null);
                    setZoom(1);
                    setCrop({ x: 0, y: 0 });
                  }}
                >
                  Заменить
                </Button>
              </div>
              <p className={s.previewHint}>Перетаскивай изображение внутри области, чтобы изменить кадрирование.</p>
            </>
          )}
        </section>
        <section className={s.panel}>
          <div className={s.form}>
            <Field
              label="Название"
              name="title"
              placeholder="Например, интерьер в стиле баухаус"
              value={title}
              maxLength={120}
              required
              onChange={(event) => setTitle(event.target.value)}
            />
            <label className={s.form}>
              <span>Описание</span>
              <textarea
                rows={5}
                maxLength={2000}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Расскажи о фотографии..."
                style={{ resize: 'vertical', padding: 14, borderRadius: 10, border: '1px solid #e5ecf4' }}
              />
            </label>
            <Field
              label="Теги"
              name="tags"
              value={tags}
              maxLength={600}
              placeholder="интерьер, архитектура, дизайн"
              onChange={(event) => setTags(event.target.value)}
              hint="До 10 тегов через запятую. Допускаются буквы, цифры, дефис и подчёркивание."
            />
            <TagSuggestions
              tags={suggestions}
              onSelect={(name) => {
                const parts = tags
                  .split(',')
                  .slice(0, -1)
                  .map((part) => part.trim())
                  .filter(Boolean);
                setTags([...parts, name].join(', '));
              }}
            />
            <label className={s.form}>
              <span>Добавить в коллекцию (необязательно)</span>
              <select
                value={collectionId}
                onChange={(event) => setCollectionId(event.target.value)}
                style={{ padding: 13, borderRadius: 10, border: '1px solid #e5ecf4', background: 'white' }}
              >
                <option value="">Без коллекции</option>
                {collections.data?.items.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>
            {publish.isError && <Alert>{publish.error.message}</Alert>}
            {notice && (
              <Alert>
                {notice} {publishedId && <Link to={routes.card(publishedId)}>Перейти к карточке</Link>}
              </Alert>
            )}
            <Button type="submit" disabled={publish.isPending || !file || !title.trim() || !!publishedId} full>
              {publishedId ? 'Карточка опубликована' : publish.isPending ? 'Публикуем...' : 'Опубликовать карточку'}
            </Button>
          </div>
        </section>
      </form>
    </main>
  );
}
