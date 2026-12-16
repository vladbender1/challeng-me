import { useState, type FormEvent } from 'react';
import type { NewChallenge } from './types';

const todayLocal = () => new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD

interface Props {
  /** Если передан — форма в режиме редактирования */
  initial?: NewChallenge;
  onSubmit: (data: NewChallenge) => Promise<void>;
  onCancel?: () => void;
}

export function ChallengeForm({ initial, onSubmit, onCancel }: Props) {
  const isEdit = initial !== undefined;
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [startDate, setStartDate] = useState(initial?.startDate ?? todayLocal);
  const [durationDays, setDurationDays] = useState(initial?.durationDays ?? 30);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), startDate, durationDays });
      if (!isEdit) {
        setTitle('');
        setDescription('');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  // HTML-валидация здесь только для удобства пользователя.
  // Бэкенд всё равно обязан проверять данные сам: запрос можно отправить и в обход формы.
  return (
    <form className={isEdit ? 'form' : 'card form'} onSubmit={handleSubmit}>
      <h2>{isEdit ? 'Редактирование' : 'Новый челлендж'}</h2>
      <label>
        Название
        <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={100}
          placeholder="30 дней без сахара" />
      </label>
      <label>
        Описание
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
          placeholder="Правила, награда для победителя…" />
      </label>
      <div className="row">
        <label>
          Старт
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
        </label>
        <label>
          Дней
          <input type="number" min={1} max={365} value={durationDays}
            onChange={(e) => setDurationDays(e.target.valueAsNumber)} required />
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button type="submit" disabled={submitting}>
          {isEdit ? (submitting ? 'Сохраняю…' : 'Сохранить') : (submitting ? 'Создаю…' : 'Создать')}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel} disabled={submitting}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}
