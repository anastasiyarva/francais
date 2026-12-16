"""Озвучивает все фразы приложения голосами Microsoft Neural (Henri, Denise) через edge-tts.
Запускается в GitHub Actions при сборке. Уже готовые файлы пропускаются."""
import asyncio, json, os, sys
import edge_tts

VOICES = {
    "henri": "fr-FR-HenriNeural",
    "denise": "fr-FR-DeniseNeural",
    "remy": "fr-FR-RemyMultilingualNeural",
    "vivienne": "fr-FR-VivienneMultilingualNeural",
}
phrases = json.load(open("scripts/phrases.json", encoding="utf-8"))
sem = asyncio.Semaphore(int(os.environ.get("TTS_CONCURRENCY", "8")))
done = failed = 0


async def one(voice_dir, voice, h, text):
    global done, failed
    path = f"public/audio/{voice_dir}/{h}.mp3"
    if os.path.exists(path) and os.path.getsize(path) > 500:
        return
    async with sem:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, voice).save(path + ".tmp")
                os.replace(path + ".tmp", path)
                done += 1
                return
            except Exception as e:  # noqa
                await asyncio.sleep(2 * (attempt + 1))
        failed += 1
        print("FAIL", voice_dir, text[:60], file=sys.stderr)


async def main():
    tasks = []
    for d, v in VOICES.items():
        os.makedirs(f"public/audio/{d}", exist_ok=True)
        tasks += [one(d, v, h, t) for h, t in phrases.items()]
    await asyncio.gather(*tasks)
    print(f"generated {done}, failed {failed}, total {len(phrases) * len(VOICES)}")
    if failed > len(tasks) * 0.2:
        sys.exit(1)


asyncio.run(main())
