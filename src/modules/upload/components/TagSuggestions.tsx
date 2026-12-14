import type { Tag } from '@/modules/tags';
import s from './TagSuggestions.module.scss';

export function TagSuggestions({ tags, onSelect }: { tags: Tag[]; onSelect: (name: string) => void }) {
  if (!tags.length) return null;
  return (
    <div className={s.list} aria-label="Рекомендованные теги">
      {tags.map((tag) => (
        <button key={tag.name} type="button" onClick={() => onSelect(tag.name)}>
          #{tag.name}
        </button>
      ))}
    </div>
  );
}
