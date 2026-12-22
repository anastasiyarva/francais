import { HashRouter, Route, Routes, useParams } from 'react-router-dom'
import { Layout } from './components/Layout'
import Today from './pages/Today'
import MapPage from './pages/MapPage'
import UnitPage from './pages/UnitPage'
import { SoundPage, SoundsList } from './pages/Sounds'
import { DeckPage, Review, WordsHome } from './pages/Words'
import { TopHome, TopPack } from './pages/Top'
import { ReadingList, ReadingPage } from './pages/Reading'
import Practice from './pages/Practice'
import Print from './pages/Print'
import Method from './pages/Method'
import { ReadRulePage, ReadRulesList } from './pages/ReadRules'
import { SongPage, SongsList } from './pages/Songs'
import { VerbPage, VerbsHome } from './pages/Verbs'
import { TensePage } from './pages/Tense'
import More from './pages/More'
import { PhrasesHome, PhraseStepPage } from './pages/Phrases'

// key={id}, чтобы при переходе к следующему уроку состояние сбрасывалось
const Keyed = ({ C }: { C: React.ComponentType }) => {
  const { id } = useParams()
  return <C key={id} />
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Today />} />
          <Route path="/carte" element={<MapPage />} />
          <Route path="/lecon/:id" element={<Keyed C={UnitPage} />} />
          <Route path="/sons" element={<SoundsList />} />
          <Route path="/sons/:id" element={<Keyed C={SoundPage} />} />
          <Route path="/mots" element={<WordsHome />} />
          <Route path="/mots/revision" element={<Review />} />
          <Route path="/mots/top" element={<TopHome />} />
          <Route path="/mots/top/:id" element={<Keyed C={TopPack} />} />
          <Route path="/mots/:id" element={<Keyed C={DeckPage} />} />
          <Route path="/phrases" element={<PhrasesHome />} />
          <Route path="/phrases/:id" element={<Keyed C={PhraseStepPage} />} />
          <Route path="/lecture" element={<ReadingList />} />
          <Route path="/lecture/:id" element={<Keyed C={ReadingPage} />} />
          <Route path="/pratique" element={<Practice />} />
          <Route path="/imprimer" element={<Print />} />
          <Route path="/methode" element={<Method />} />
          <Route path="/lire" element={<ReadRulesList />} />
          <Route path="/lire/:id" element={<Keyed C={ReadRulePage} />} />
          <Route path="/chansons" element={<SongsList />} />
          <Route path="/chansons/:id" element={<Keyed C={SongPage} />} />
          <Route path="/verbes" element={<VerbsHome />} />
          <Route path="/verbes/:id" element={<Keyed C={VerbPage} />} />
          <Route path="/temps/:id" element={<Keyed C={TensePage} />} />
          <Route path="/plus" element={<More />} />
          <Route path="*" element={<Today />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
