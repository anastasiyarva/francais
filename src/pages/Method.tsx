import { useEffect, useState } from 'react'
import { method } from '../data/curriculum'
import { useStore } from '../lib/store'
import { frenchVoices, onVoices, speak, bestVoice, canRecognize, canRecord, voiceGender } from '../lib/speech'
import { today } from '../lib/text'
import { VoiceStatus } from '../components/Layout'
import { GoogleVoiceSetup } from '../components/GoogleVoice'
import { VoiceCompare } from '../components/VoiceCompare'

export default function Method() {
  const s = useStore()
  const [voices, setVoices] = useState(frenchVoices())
  useEffect(() => {
    const off = onVoices(() => setVoices(frenchVoices()))
    return () => {
      off()
    }
  }, [])
  const current = bestVoice(s.settings.voiceURI)

  const exportData = () => {
    const raw = localStorage.getItem('francais-v1') ?? '{}'
    const blob = new Blob([raw], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `francais-progress-${today()}.json`
    a.click()
  }
  const importData = (f: File) => {
    f.text().then((t) => {
      try {
        s.importState(t)
        alert('Прогресс загружен')
      } catch {
        alert('Не получилось прочитать файл')
      }
    })
  }

  // Последние 14 дней
  const last = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (13 - i))
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return { k, d, m: s.days[k]?.minutes ?? 0 }
  })
  const max = Math.max(s.settings.goalMinutes, ...last.map((x) => x.m))

  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Méthode & réglages</p>
        <h1>Метод и настройки</h1>
      </header>

      <div className="card">
        <h2>На чем построено приложение</h2>
        <div className="method">
          {method.map((m) => (
            <div key={m.book} className="method-row">
              <b>{m.book}</b>
              <span>{m.role}</span>
            </div>
          ))}
        </div>
        <h3>Как заниматься 2+ часа в день</h3>
        <ul>
          <li>Утро: фонетика (20 мин) и новый урок (45 мин). Новый урок проходи за 2 или 3 дня: день 1 диалог и слова, день 2 грамматика и упражнения, день 3 повтор и диктант.</li>
          <li>Днем: повтор карточек (25 мин). Не пропускай, FSRS работает только при регулярности.</li>
          <li>Вечер: чтение (20 мин), диктант и говорение (20 мин), пропись (10 мин).</li>
          <li>Говори вслух всегда, даже когда никто не слышит. Shadowing каждой реплики диалога.</li>
        </ul>
      </div>

      <div className="card">
        <h2>Минуты за 2 недели</h2>
        <div className="bars">
          {last.map((x) => (
            <div key={x.k} className="bar-col" title={`${x.k}: ${Math.round(x.m)} мин`}>
              <div className={`bar ${x.m >= s.settings.goalMinutes ? 'hit' : ''}`} style={{ height: `${(x.m / max) * 100}%` }} />
              <span>{x.d.getDate()}</span>
            </div>
          ))}
        </div>
      </div>

      <VoiceCompare />

      <GoogleVoiceSetup />

      <div className="card settings">
        <h2>Настройки</h2>
        <label>
          Имя
          <input className="inp" value={s.settings.name} onChange={(e) => s.setSettings({ name: e.target.value })} />
        </label>
        <div>
          <b className="small">Озвучка</b>
          <p className="small muted">★ Студия: все фразы приложения заранее записаны голосами Microsoft Henri (мужской) и Denise (женский). Бесплатно, без ключей, работает в Chrome и на телефоне. Свои добавленные слова озвучивает голос браузера.</p>
          <VoiceStatus />
        </div>
        <label>
          Системный голос ({voices.length} французских найдено)
          <select className="inp" value={current?.voiceURI ?? ''} onChange={(e) => s.setSettings({ voiceURI: e.target.value })}>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {voiceGender(v) === 'male' ? '♂ ' : voiceGender(v) === 'female' ? '♀ ' : ''}{v.name} ({v.lang})
              </option>
            ))}
          </select>
        </label>
        {voices.length > 0 && !voices.some((v) => voiceGender(v) === 'male') && (
          <p className="small muted">Мужской французский голос в этом браузере не найден. В Edge есть «Microsoft Henri Online (Natural)» и «Remy». В Windows можно добавить: Параметры, Время и язык, Речь, Добавить голоса, Français (France), голос Paul.</p>
        )}
        {!voices.length && <p className="err small">Французский голос не найден. В Windows: Параметры, Время и язык, Речь, Добавить голоса, Français (France). Лучше всего звучат голоса Microsoft Natural в Edge.</p>}
        <label>
          Скорость речи: {s.settings.rate.toFixed(2)}
          <input type="range" min={0.5} max={1.2} step={0.05} value={s.settings.rate} onChange={(e) => s.setSettings({ rate: Number(e.target.value) })} />
        </label>
        <button className="btn ghost" onClick={() => speak('Bonjour Anastasiya ! Bienvenue dans ton application de français.')}>
          Проверить голос
        </button>
        <label>
          Цель в минутах в день
          <input className="inp" type="number" min={15} max={480} value={s.settings.goalMinutes} onChange={(e) => s.setSettings({ goalMinutes: Number(e.target.value) })} />
        </label>
        <label>
          Новых карточек в день
          <input className="inp" type="number" min={5} max={100} value={s.settings.newCardsPerDay} onChange={(e) => s.setSettings({ newCardsPerDay: Number(e.target.value) })} />
        </label>
        <label>
          Тема
          <select className="inp" value={s.settings.theme} onChange={(e) => s.setSettings({ theme: e.target.value as 'auto' })}>
            <option value="auto">Как в системе</option>
            <option value="light">Светлая</option>
            <option value="dark">Темная</option>
          </select>
        </label>
        <p className="small muted">
          Распознавание речи: {canRecognize ? 'доступно' : 'нет (открой в Chrome или Edge)'} · Запись голоса: {canRecord ? 'доступна' : 'нет'}
        </p>
      </div>

      <div className="card">
        <h2>Прогресс</h2>
        <p className="muted small">Прогресс хранится в браузере. Чтобы перенести на телефон, сохрани файл и загрузи его там.</p>
        <div className="row gap wrap">
          <button className="btn primary" onClick={exportData}>
            Сохранить файл прогресса
          </button>
          <label className="btn ghost">
            Загрузить файл
            <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
          </label>
          <button
            className="btn danger"
            onClick={() => {
              if (confirm('Удалить весь прогресс?')) s.reset()
            }}
          >
            Сбросить
          </button>
        </div>
      </div>
    </div>
  )
}
