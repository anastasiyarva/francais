import { create } from 'zustand'
// Окно слова: открывается по нажатию на любое французское слово или по кнопке «+»
interface UI {
  open: boolean
  word: string
  ru?: string
  ex?: string
  exRu?: string
  deck?: string
  show: (w?: { word?: string; ru?: string; ex?: string; exRu?: string; deck?: string }) => void
  hide: () => void
}
export const useUI = create<UI>()((set) => ({
  open: false,
  word: '',
  show: (w) => set({ open: true, word: w?.word ?? '', ru: w?.ru, ex: w?.ex, exRu: w?.exRu, deck: w?.deck }),
  hide: () => set({ open: false }),
}))
