import { useState } from 'react'
import { useStore } from '../lib/store'
import { GOOGLE_VOICES, googleSynth } from '../lib/speech'

const TEST = 'Bonjour Anastasiya ! Aujourd\'hui, nous allons apprendre à lire en français.'

export function GoogleVoiceSetup() {
  const s = useStore()
  const [key, setKey] = useState(s.settings.googleKey ?? '')
  const [state, setState] = useState<'idle' | 'testing' | 'ok' | 'err'>(s.settings.googleKey ? 'ok' : 'idle')
  const [err, setErr] = useState('')
  const gender = s.settings.gender ?? 'male'
  const voice = s.settings.googleVoice || GOOGLE_VOICES[gender][0][0]

  const play = async (v: string, k = key) => {
    const blob = await googleSynth(TEST, v, k.trim())
    const a = new Audio(URL.createObjectURL(blob))
    await a.play()
  }

  const save = async () => {
    setState('testing')
    setErr('')
    try {
      await play(voice)
      s.setSettings({ googleKey: key.trim(), engine: 'google' })
      setState('ok')
    } catch (e) {
      setState('err')
      setErr((e as Error).message)
    }
  }

  return (
    <div className="card gvoice">
      <div className="row between wrap gap">
        <div>
          <p className="eyebrow">Рекомендую</p>
          <h2>★ HD-голос Google (как живой диктор)</h2>
        </div>
        {state === 'ok' && <span className="pill good">Подключен</span>}
      </div>
      <p className="small">
        Голоса Google <b>Chirp 3 HD</b> звучат как настоящий француз, с правильной интонацией и связками. Бесплатно до 1 млн символов в месяц; каждая фраза озвучивается один раз и сохраняется, так что тебе хватит с запасом.
      </p>

      {state !== 'ok' && (
        <ol className="small steps-list">
          <li>
            Открой <a href="https://console.cloud.google.com/apis/library/texttospeech.googleapis.com" target="_blank" rel="noreferrer">Cloud Text-to-Speech API</a>, войди Google-аккаунтом, создай проект и нажми <b>Enable</b> (попросит привязать карту для проверки, списаний в пределах бесплатного лимита нет).
          </li>
          <li>
            Открой <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer">Credentials</a>, <b>Create credentials</b>, <b>API key</b>.
          </li>
          <li>
            В настройках ключа: <b>Application restrictions</b>, Websites, добавь <code>https://anastasiyarva.github.io/*</code>; <b>API restrictions</b>, только Cloud Text-to-Speech API. Так ключ не сможет использовать никто другой.
          </li>
          <li>Вставь ключ ниже. Он хранится только в твоем браузере и не попадает в репозиторий.</li>
        </ol>
      )}

      <div className="add-form">
        <input className="inp" type="password" placeholder="API key (AIza…)" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" />
        <button className="btn primary" disabled={!key.trim() || state === 'testing'} onClick={save}>
          {state === 'testing' ? 'Проверяю…' : state === 'ok' ? 'Сохранить' : 'Подключить и проверить'}
        </button>
      </div>
      {state === 'err' && <p className="err small">Не получилось: {err}. Проверь, что API включен и ключ скопирован целиком.</p>}

      {s.settings.googleKey && (
        <div className="gv-voices">
          <p className="small muted">Выбери голос ({gender === 'male' ? 'мужские' : 'женские'}), нажми, чтобы послушать:</p>
          <div className="chips">
            {GOOGLE_VOICES[gender].map(([id, label]) => (
              <button
                key={id}
                className={`chip static ${voice === id ? 'on' : ''}`}
                onClick={() => {
                  s.setSettings({ googleVoice: id, engine: 'google' })
                  play(id, s.settings.googleKey).catch((e) => setErr((e as Error).message))
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="row gap wrap">
            <button className="btn ghost sm" onClick={() => s.setSettings({ engine: 'google' })}>
              Использовать HD-голос
            </button>
            <button
              className="btn ghost sm danger"
              onClick={() => {
                s.setSettings({ googleKey: '', engine: 'neural' })
                setKey('')
                setState('idle')
              }}
            >
              Удалить ключ
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
