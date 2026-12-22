# Français pour Nastia

Личное веб-приложение для изучения французского с нуля до B2.

**Открыть:** https://anastasiyarva.github.io/francais/

## Что внутри
- **Фонетика**: 24 темы (все гласные, носовые, полугласные, R, liaison, интонация), IPA, минимальные пары, тренировка на слух
- **18 уроков A1–A2**: диалог (Assimil), слова с транскрипцией, грамматика с таблицами (Grammaire progressive), упражнения 9 типов
- **Интервальное повторение** по алгоритму FSRS (как в Anki), три направления карточек
- **Произношение**: распознавание речи (Chrome/Edge) с пословной оценкой + запись своего голоса
- **Чтение**: адаптированные тексты для взрослых, клик по слову озвучивает
- **Практика**: диктанты, shadowing, грамматика вперемешку
- **Пропись**: печать листов для письма от руки
- План на день на ~2 часа, XP, серия дней, карта A1–B2, офлайн (PWA)

## Методика
Édito / Alter Ego+ (темы), Grammaire progressive du français (грамматика), Assimil (диалоги), Phonétique progressive (звуки), Fluent Forever (звуки сначала, SRS), FSRS.

## Разработка
```bash
npm install
npm run dev
```
Деплой на GitHub Pages идет автоматически при пуше в `main` (Settings, Pages, Source: GitHub Actions).

Контент лежит в `src/data/`: чтобы добавить урок, допиши объект в `units-*.ts`.

Частотный список: Lexique 3.83 (lexique.org), CC BY-SA 4.0. Переводы и примеры: scripts/top.
Спряжения: french-verbs-lefff (Apache-2.0), сверка с Lexique 3.83. Сборка: scripts/top/conj.py, conj-ipa.ts.
