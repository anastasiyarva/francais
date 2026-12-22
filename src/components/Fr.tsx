import { memo } from 'react'
import { useStore } from '../lib/store'
import { translit } from '../lib/translit'
import { useUI } from '../lib/ui'

/** Русская транскрипция под французским текстом. Маленькая н = звук в нос */
export const Tr = memo(function Tr({ text, syll, force }: { text: string; syll?: boolean; force?: boolean }) {
  const on = useStore((s) => s.settings.showTr !== false)
  if (!on && !force) return null
  const r = translit(text, syll)
  if (!r) return null
  return (
    <span className="tr" lang="ru" title="Как это звучит русскими буквами. Жирная буква: ударение, маленькая н: звук в нос">
      {r.split(/(ⁿ|.\u0301)/).map((p, i) => (p === 'ⁿ' ? <sup key={i}>н</sup> : p.endsWith('\u0301') ? <b key={i}>{p[0]}</b> : p))}
    </span>
  )
})

/** Французская фраза, где каждое слово нажимается: перевод, звук, в карточки */
export function FrText({ text, ru, tr = true, className = '' }: { text: string; ru?: string; tr?: boolean; className?: string }) {
  const show = useUI((s) => s.show)
  return (
    <span className={`frt ${className}`}>
      <span className="fr" lang="fr">
        {text.split(/(\s+)/).map((w, i) =>
          /^\s*$/.test(w) || !/[a-zà-ÿœ]/i.test(w) ? (
            w
          ) : (
            <span key={i} className="w" onClick={(e) => (e.stopPropagation(), show({ word: w.replace(/^[«"(]+|[»",.!?:;)…]+$/g, ''), ex: text, exRu: ru }))}>
              {w}
            </span>
          ),
        )}
      </span>
      {tr && <Tr text={text} />}
    </span>
  )
}

/** Кнопка «в карточки» рядом со словом */
export function AddBtn({ word, ru, ex, exRu, emoji, source, label }: { word: string; ru: string; ex?: string; exRu?: string; emoji?: string; source: string; label?: boolean }) {
  const has = useStore((s) => !!s.cards[word.toLowerCase().trim()])
  const add = useStore((s) => s.addWords)
  return (
    <button
      type="button"
      className={`addb ${has ? 'has' : ''}`}
      aria-label={has ? `${word}: уже в карточках` : `Добавить «${word}» в карточки`}
      title={has ? 'Уже в карточках' : 'В карточки'}
      disabled={has}
      onClick={(e) => {
        e.stopPropagation()
        add([{ fr: word, ru, ex, exRu, emoji }], source)
      }}
    >
      {has ? '✓' : '+'}
      {label && <span>{has ? 'в карточках' : 'в карточки'}</span>}
    </button>
  )
}
