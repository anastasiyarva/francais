import { useState } from 'react'
import { useUI } from '../lib/ui'
import { Tr } from './Fr'
import { canRecognize, canRecord, recognize, speak, startRecording } from '../lib/speech'
import { wordDiff } from '../lib/text'

export function SpeakBtn({ text, slow, small, label }: { text: string; slow?: boolean; small?: boolean; label?: string }) {
  const [on, setOn] = useState(false)
  return (
    <button
      type="button"
      className={`speak ${small ? 'sm' : ''} ${on ? 'on' : ''}`}
      onClick={async (e) => {
        e.stopPropagation()
        setOn(true)
        await speak(text, slow ? { rate: 0.6 } : {})
        setOn(false)
      }}
      aria-label={`Озвучить: ${text}`}
      title={slow ? 'Медленно' : 'Слушать'}
    >
      {slow ? <TurtleIcon /> : <SpeakerIcon />}
      {label && <span>{label}</span>}
    </button>
  )
}

export function SpeakerIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  )
}
export function TurtleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 15c0-4 3.5-7 7.5-7S19 11 19 15H4Z" fill="currentColor" opacity=".25" />
      <path d="M4 15c0-4 3.5-7 7.5-7S19 11 19 15H4ZM19 13h2.5M6 15l-1 3M17 15l1 3M2 14l2 1" />
    </svg>
  )
}
export function MicIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  )
}

export type SpeechResult = { score: number; heard: string }

// Проверка произношения: распознавание речи + запись своего голоса для сравнения
export function SpeechCheck({ text, onResult, compact }: { text: string; onResult?: (r: SpeechResult) => void; compact?: boolean }) {
  const [state, setState] = useState<'idle' | 'listening' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<{ tokens: { w: string; ok: boolean }[]; score: number; heard: string } | null>(null)
  const [err, setErr] = useState('')
  const [rec, setRec] = useState<null | (() => Promise<string>)>(null)
  const [mine, setMine] = useState('')

  const listen = async () => {
    setState('listening')
    setErr('')
    try {
      const alts = await recognize()
      if (!alts.length) {
        setState('error')
        setErr('Ничего не услышала. Говори чуть громче и ближе к микрофону.')
        return
      }
      const best = alts.map((a) => ({ a, d: wordDiff(text, a) })).sort((x, y) => y.d.score - x.d.score)[0]
      setResult({ ...best.d, heard: best.a })
      setState('done')
      onResult?.({ score: best.d.score, heard: best.a })
    } catch (e) {
      setState('error')
      const m = (e as Error).message
      setErr(m === 'not-allowed' ? 'Разреши доступ к микрофону в браузере.' : m === 'network' ? 'Распознаванию нужен интернет.' : 'Не получилось распознать. Попробуй еще раз.')
    }
  }

  const toggleRec = async () => {
    if (rec) {
      const url = await rec()
      setRec(null)
      setMine(url)
    } else {
      try {
        const stop = await startRecording()
        setRec(() => stop)
      } catch {
        setErr('Нет доступа к микрофону.')
      }
    }
  }

  const pct = result ? Math.round(result.score * 100) : 0
  return (
    <div className={`speech ${compact ? 'compact' : ''}`}>
      <div className="row gap">
        {canRecognize && (
          <button type="button" className={`btn mic ${state === 'listening' ? 'live' : ''}`} onClick={listen} disabled={state === 'listening'}>
            <MicIcon /> {state === 'listening' ? 'Слушаю…' : 'Сказать'}
          </button>
        )}
        {canRecord && (
          <button type="button" className={`btn ghost ${rec ? 'live' : ''}`} onClick={toggleRec}>
            <span className="dot" /> {rec ? 'Стоп' : 'Записать себя'}
          </button>
        )}
        {mine && (
          <span className="row gap-s">
            <audio src={mine} controls className="mine" />
            <SpeakBtn text={text} small label="Эталон" />
          </span>
        )}
      </div>
      {!canRecognize && !compact && <p className="muted small">Распознавание речи работает в Chrome и Edge. Здесь можно записать себя и сравнить с эталоном.</p>}
      {err && <p className="err small">{err}</p>}
      {result && (
        <div className="speech-res">
          <div className={`score ${pct >= 85 ? 'good' : pct >= 60 ? 'mid' : 'bad'}`}>{pct}%</div>
          <div>
            <div className="fr-line">
              {result.tokens.map((t, i) => (
                <span key={i} className={t.ok ? 'ok' : 'miss'}>
                  {t.w}{' '}
                </span>
              ))}
            </div>
            <div className="muted small">Услышала: «{result.heard}»</div>
            {result.tokens.some((t) => !t.ok) ? (
              <ul className="fixes">
                {result.tokens.filter((t) => !t.ok).slice(0, 3).map((t, i) => (
                  <li key={i}>
                    <SpeakBtn text={t.w} small slow />
                    <span>
                      <button type="button" className="linkish" onClick={() => useUI.getState().show({ word: t.w })}>
                        {t.w}
                      </button>{' '}
                      <Tr text={t.w} syll force />
                      <br />
                      <span className="small muted">{soundTip(t.w)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="small ok-line">Все слова прозвучали верно</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Подсказка, куда поставить язык и губы: по самому трудному звуку слова
export function soundTip(word: string): string {
  const w = word.toLowerCase()
  if (/(?:ain|ein|in|im|un)(?![aeiouyéèhnm])/.test(w)) return 'улыбнись и скажи «э» в нос, без «н» на конце'
  if (/(?:an|am|en|em)(?![aeiouyéèhnm])/.test(w)) return 'открой рот и скажи «а» в нос, язык не трогает небо'
  if (/(?:on|om)(?![aeiouyéèhnm])/.test(w)) return 'губы маленьким кружком, «о» в нос'
  if (/(?:^|[^oeaqg])u(?!n|m)/.test(w)) return 'скажи «и», не двигай язык и вытяни губы трубочкой'
  if (/eu|œu/.test(w)) return 'скажи «э» и округли губы, без «й» в начале'
  if (/ou/.test(w)) return 'обычное «у», губы сильно вперед'
  if (/r/.test(w)) return 'кончик языка внизу у зубов, «р» рождается в горле, как мягкое «х»'
  if (/[stdxzp]$/.test(w)) return 'последняя буква не читается'
  return 'послушай медленно и повтори по слогам'
}

// Живое произношение носителей: Forvo (слово) и YouGlish (слово в реальных видео)
export function NativeLinks({ word }: { word: string }) {
  const w = word.split('/')[0].replace(/\(.*?\)/g, '').replace(/^(le|la|les|l'|un|une|des)\s*/i, '').trim()
  return (
    <span className="native" onClick={(e) => e.stopPropagation()}>
      <a href={`https://forvo.com/word/${encodeURIComponent(w)}/#fr`} target="_blank" rel="noreferrer" title="Носители на Forvo">
        Forvo
      </a>
      <a href={`https://youglish.com/pronounce/${encodeURIComponent(w)}/french`} target="_blank" rel="noreferrer" title="Слово в реальных видео">
        В видео
      </a>
    </span>
  )
}
