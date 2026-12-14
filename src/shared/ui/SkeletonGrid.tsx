import s from './skeleton.module.scss';

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className={s.grid} role="status" aria-label="Загружаем изображения">
      {Array.from({ length: count }, (_, index) => (
        <div className={s.tile} key={index} aria-hidden="true">
          <div className={s.media} />
          <div className={s.body}>
            <div className={s.title} />
            <div className={s.author} />
            <div className={s.meta} />
          </div>
        </div>
      ))}
      <span className="sr-only">Загружаем изображения</span>
    </div>
  );
}
