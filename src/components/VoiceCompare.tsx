import { useEffect, useState } from 'react'
import { useStore } from '../lib/store'
import { STUDIO_VOICES, studioSample, frenchVoices, onVoices, voiceGender, setSpeechSettings, speak } from '../lib/speech'

const SAMPLES = ["Bonjour, je m'appelle Anastasiya. J'habite à Tachkent.", 'Les enfants mangent du pain et du fromage.', 'Ma sœur a deux fleurs bleues.']

// Сравнение голосов: одна и та же фраза разными голосами, выбор по слуху
export function VoiceCompare() {
  const s = useStore()
  const [sample, setSample] = useState(0)
  const [voices, setVoices] = useState(frenchVoices())
  useEffect(() => {
    const off = onVoices(() => setVoices(frenchVoices()))
    return () => {
      off()
    }
  }, [])
  const text = SAMPLES[sample]
  const st = s.settings
  const playFile = (dir: string) => {
    const a = new Audio(studioSample(dir, text))
    a.play()
  }
  const playSystem = (uri: string) => {
    setSpeechSettings({ voiceURI: uri, rate: st.rate, gender: st.gender, engine: 'system', googleKey: st.googleKey, googleVoice: st.googleVoice, studioVoice: st.studioVoice })
    speak(text).then(() => setSpeechSettings({ ...st, engine: st.engine }))
  }
  const studio = [...STUDIO_VOICES.male.map((v) => ({ dir: v[0], label: v[1], g: 'male' as const })), ...STUDIO_VOICES.female.map((v) => ({ dir: v[0], label: v[1], g: 'female' as const }))]
  const isOn = (kind: string, id: string) => (kind === 'studio' ? st.engine === 'studio' && (st.studioVoice || STUDIO_VOICES[st.gender][0][0]) === id : st.engine === 'system' && st.voiceURI === id)

  return (
    <div className="card">
      <h2>Сравнить голоса</h2>
      <p className="small muted">Нажми ▶, чтобы послушать одну и ту же фразу разными голосами. «Выбрать» делает голос основным во всем приложении.</p>
      <div className="seg sample-seg">
        {SAMPLES.map((_t, i) => (
          <button key={i} className={sample === i ? 'on' : ''} onClick={() => setSample(i)}>
            Фраза {i + 1}
          </button>
        ))}
      </div>
      <p className="fr big">{text}</p>
      <div className="vc-list">
        {studio.map((v) => (
          <div key={v.dir} className={`vc-row ${isOn('studio', v.dir) ? 'on' : ''}`}>
            <button className="speak sm" onClick={() => playFile(v.dir)}>
              ▶
            </button>
            <span>
              <b>{v.label}</b> <span className="muted small">Microsoft, {v.g === 'male' ? 'мужской' : 'женский'}, записан заранее</span>
            </span>
            <button className="btn sm" onClick={() => s.setSettings({ engine: 'studio', gender: v.g, studioVoice: v.dir })}>
              {isOn('studio', v.dir) ? 'Выбран' : 'Выбрать'}
            </button>
          </div>
        ))}
        {voices.map((v) => (
          <div key={v.voiceURI} className={`vc-row ${isOn('system', v.voiceURI) ? 'on' : ''}`}>
            <button className="speak sm" onClick={() => playSystem(v.voiceURI)}>
              ▶
            </button>
            <span>
              <b>{v.name}</b> <span className="muted small">браузер, {voiceGender(v) === 'male' ? 'мужской' : voiceGender(v) === 'female' ? 'женский' : v.lang}</span>
            </span>
            <button className="btn sm" onClick={() => s.setSettings({ engine: 'system', voiceURI: v.voiceURI, gender: voiceGender(v) === 'female' ? 'female' : 'male' })}>
              {isOn('system', v.voiceURI) ? 'Выбран' : 'Выбрать'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
