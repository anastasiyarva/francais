import { VerbLink } from './Conj'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore, deckOf, cardId } from '../lib/store'
import { useUI } from '../lib/ui'
import { lookup } from '../lib/dict'
import { speak } from '../lib/speech'
import { toIpa } from '../lib/translit'
import { NativeLinks, SpeakBtn, SpeechCheck } from './Audio'
import { AccentBar } from './Exercises'
import { Tr } from './Fr'
import { toast } from '../lib/fx'

const EMOJI = ['❤️', '⭐', '😊', '😂', '😱', '🍽️', '☕', '🏠', '🏢', '🚇', '✈️', '👗', '🎵', '📚', '💼', '🌿', '🐈', '🌧️', '💡', '🔥']

export function WordDialog() {
  const ui = useUI()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (ui.open && !d.open) d.showModal()
    if (!ui.open && d.open) d.close()
  }, [ui.open])
  return (
    <dialog ref={ref} className="sheetd" aria-label="Слово" onClose={ui.hide} onClick={(e) => e.target === ref.current && ui.hide()}>
      {ui.open && <Inner key={ui.word + ui.ex} />}
    </dialog>
  )
}

function Inner() {
  const ui = useUI()
  const st = useStore()
  const isNew = !ui.word
  const found = useMemo(() => (ui.word ? lookup(ui.word) : undefined), [ui.word])
  const [fr, setFr] = useState(ui.word)
  const saved = st.cards[cardId(fr)] ?? (found && st.cards[cardId(found.fr)])
  const [ru, setRu] = useState(saved?.ru ?? ui.ru ?? found?.ru ?? '')
  const [note, setNote] = useState(saved?.note ?? '')
  const [emoji, setEmoji] = useState(saved?.emoji ?? found?.emoji ?? '')
  const [deck, setDeck] = useState(saved ? deckOf(saved) : ui.deck ?? 'me')
  const [newDeck, setNewDeck] = useState('')
  const [edit, setEdit] = useState(isNew)
  const inp = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (ui.word) speak(ui.word)
    else inp.current?.focus()
  }, [])

  // автоперевод из словаря приложения, пока печатаешь
  const auto = useMemo(() => (isNew && fr.trim().length > 1 ? lookup(fr) : undefined), [fr])
  const insert = (c: string) => {
    const el = inp.current
    if (!el) return setFr((v) => v + c)
    const a = el.selectionStart ?? fr.length
    const b = el.selectionEnd ?? a
    setFr(fr.slice(0, a) + c + fr.slice(b))
    requestAnimationFrame(() => (el.focus(), el.setSelectionRange(a + 1, a + 1)))
  }

  const save = () => {
    const word = (isNew ? fr : edit ? fr : found?.fr ?? fr).trim()
    const tr = (ru || auto?.ru || '').trim()
    if (!word || !tr) return
    let d: string | undefined = deck
    if (deck === '+') {
      if (!newDeck.trim()) return
      d = st.addDeck(newDeck)
    }
    const own = d.startsWith('deck:') ? d : undefined
    const id = saved?.id ?? cardId(word)
    if (st.cards[id]) st.updateCard(id, { ru: tr, note: note.trim() || undefined, emoji: emoji || undefined, deck: own ?? (deckOf(st.cards[id]) === d ? st.cards[id].deck : d === 'me' ? 'me' : st.cards[id].deck) })
    else st.addWords([{ fr: word, ru: tr, note: note.trim() || undefined, emoji: emoji || undefined, ex: ui.ex && ui.ex !== word ? ui.ex : found?.ex, exRu: ui.ex && ui.ex !== word ? ui.exRu : found?.exRu }], 'me', own)
    toast(saved ? 'Карточка сохранена' : `«${word}» в карточках`)
    ui.hide()
  }

  return (
    <form method="dialog" className="wd" onSubmit={(e) => (e.preventDefault(), save())}>
      <button type="button" className="round wd-x" aria-label="Закрыть" onClick={ui.hide}>
        ×
      </button>

      {isNew ? (
        <>
          <h2>Новая карточка</h2>
          <label className="fld">
            <span>По-французски</span>
            <input ref={inp} className="inp" value={fr} onChange={(e) => setFr(e.target.value)} placeholder="например, le papillon" autoCapitalize="off" autoCorrect="off" spellCheck={false} lang="fr" />
          </label>
          <AccentBar onPick={insert} />
          <div className="wd-live">{fr.trim() ? <><Tr text={fr} syll force /><SpeakBtn text={fr} small /><SpeakBtn text={fr} small slow /></> : <span className="muted small">Транскрипция и звук появятся сами</span>}</div>
        </>
      ) : (
        <div className="wd-top">
          {emoji && <span className="wd-emoji">{emoji}</span>}
          <h2 className="fr" lang="fr">{ui.word}</h2>
          <p className="wd-tr"><Tr text={ui.word} syll force /></p>
          <p className="ipa">[{toIpa(ui.word).replace(/-/g, '')}]</p>
          <div className="row gap-s center">
            <SpeakBtn text={ui.word} />
            <SpeakBtn text={ui.word} slow />
          </div>
          {found?.info && <p className="small muted">{found.info}</p>}
        </div>
      )}

      <label className="fld">
        <span>Перевод</span>
        <input className="inp" value={ru} onChange={(e) => setRu(e.target.value)} placeholder={auto ? auto.ru : 'напиши перевод'} />
      </label>
      {auto && !ru && <button type="button" className="chip static" onClick={() => (setRu(auto.ru), auto.emoji && setEmoji(auto.emoji))}>Подставить: {auto.ru}</button>}

      {!isNew && <VerbLink word={ui.word} full onGo={ui.hide} />}
      {!isNew && <SpeechCheck text={ui.word} compact />}

      <details className="wd-more" open={edit} onToggle={(e) => setEdit((e.target as HTMLDetailsElement).open)}>
        <summary>Сделать карточку своей</summary>
        <div className="emoji-row" role="group" aria-label="Картинка">
          {EMOJI.map((x) => (
            <button key={x} type="button" className={emoji === x ? 'on' : ''} aria-pressed={emoji === x} onClick={() => setEmoji(emoji === x ? '' : x)}>
              {x}
            </button>
          ))}
        </div>
        <label className="fld">
          <span>Моя ассоциация</span>
          <input className="inp" value={note} onChange={(e) => setNote(e.target.value)} placeholder="с кем или с чем связано это слово" />
        </label>
        <label className="fld">
          <span>Колода</span>
          <select className="inp" value={deck} onChange={(e) => setDeck(e.target.value)}>
            <option value="me">Мои слова</option>
            {deck !== 'me' && deck !== '+' && !st.decks[deck] && <option value={deck}>Как сейчас</option>}
            {Object.entries(st.decks).map(([id, d]) => (
              <option key={id} value={id}>
                {d.name}
              </option>
            ))}
            <option value="+">+ Новая колода</option>
          </select>
        </label>
        {deck === '+' && <input className="inp" value={newDeck} onChange={(e) => setNewDeck(e.target.value)} placeholder="Название колоды" aria-label="Название колоды" />}
      </details>

      <button className="btn primary wide" disabled={!(isNew ? fr.trim() : true) || !(ru.trim() || auto) || (deck === '+' && !newDeck.trim())}>
        {saved ? 'Сохранить изменения' : 'Добавить в карточки'}
      </button>
      {!isNew && (
        <p className="center">
          <NativeLinks word={ui.word} />
        </p>
      )}
    </form>
  )
}
