import { useEffect, useState } from 'react';
import { api } from './api';
import { ChallengeForm } from './ChallengeForm';
import type { Challenge, NewChallenge } from './types';

const DAY_MS = 24 * 60 * 60 * 1000;

function progressLabel({ startDate, durationDays }: Challenge): string {
  const start = new Date(`${startDate}T00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = Math.floor((today.getTime() - start.getTime()) / DAY_MS) + 1;

  if (day < 1) return `Старт через ${1 - day} дн.`;
  if (day > durationDays) return 'Завершён';
  return `День ${day} из ${durationDays}`;
}

export function App() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setChallenges(await api.list());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(data: NewChallenge) {
    const created = await api.create(data);
    setChallenges((prev) => [...prev, created]);
  }

  async function handleUpdate(id: number, data: NewChallenge) {
    const updated = await api.update(id, data);
    setChallenges((prev) => prev.map((c) => (c.id === id ? updated : c)));
    setEditingId(null);
  }

  async function handleDelete(id: number) {
    try {
      await api.remove(id);
      setChallenges((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert(`Не удалось удалить: ${(err as Error).message}`);
    }
  }

  return (
    <main>
      <h1>Челленджи с друзьями</h1>

      <ChallengeForm onSubmit={handleCreate} />

      <section>
        <h2>Все челленджи</h2>
        {loading && <p className="muted">Загрузка…</p>}
        {error && (
          <div className="card error-box">
            <p>Не удалось загрузить список: {error}</p>
            <p className="muted">Бэкенд запущен на http://localhost:3000?</p>
            <button onClick={load}>Повторить</button>
          </div>
        )}
        {!loading && !error && challenges.length === 0 && (
          <p className="muted">Пока пусто. Создай первый челлендж.</p>
        )}
        <ul className="list">
          {challenges.map((c) =>
            editingId === c.id ? (
              <li key={c.id} className="card">
                <ChallengeForm
                  initial={{ title: c.title, description: c.description, startDate: c.startDate, durationDays: c.durationDays }}
                  onSubmit={(data) => handleUpdate(c.id, data)}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            ) : (
              <li key={c.id} className="card">
                <div className="card-head">
                  <h3>{c.title}</h3>
                  <span className="badge">{progressLabel(c)}</span>
                </div>
                {c.description && <p>{c.description}</p>}
                <div className="card-foot">
                  <span className="muted">с {c.startDate}, {c.durationDays} дн.</span>
                  <div className="actions">
                    <button className="link" onClick={() => setEditingId(c.id)}>Изменить</button>
                    <button className="link-danger" onClick={() => handleDelete(c.id)}>Удалить</button>
                  </div>
                </div>
              </li>
            ),
          )}
        </ul>
      </section>
    </main>
  );
}
