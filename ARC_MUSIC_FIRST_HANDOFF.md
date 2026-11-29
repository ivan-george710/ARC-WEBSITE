# ARC music-first launch film ? production handoff

## Delivery
New 60-second 16:9 film, 1920 ? 1080, 30 fps H.264/AAC master and 1280 ? 720 sharing preview. Editable React/Remotion project, three WAV production stems, candidate comparison, source/license evidence and frame-accurate beat/timing maps are supplied. Existing intro exports and website source were not edited.

## Music-first record
Seven candidates were obtained from Mixkit and compared before the new sequence was authored. The strongest structural candidates were Sparta (Arulo), Torn Threads (Ahjay Stelino), and Games Music (Grigoriy Nuzhny). See `music/SELECTION.md` for the full comparison, including rejected ambient/continuous alternatives.

Selected: **Sparta ? Arulo**. The music edit was created and SHA-256 locked in `music/MUSIC_LOCK.json` before picture creation. Analysis found the first source bass entry at 32.01 seconds, a low-energy source passage at 64?72, rebuild at 72?80, and returning bass at 80.01. A 120 BPM grid gives 15 frames per beat at 30 fps. No time stretching was used. The song's phrases determine the new edit:

| Film time | Source time | Musical structure / picture |
|---|---|---|
| 0?4 | 0?4 | Opening motif / ARC line and statement |
| 4?12 | 24?32 | Percussion build / static plan and changing circumstances |
| 12?28 | 32?48 | First bass phrase / product reveal and adaptation montage |
| 28?36 | 64?72 | Natural breakdown / Day One and Day 200 |
| 36?44 | 72?80 | Rebuild / Train, Nourish, Recover, Progress |
| 44?52 | 80?88 | Full bass return / network and system climax |
| 52?60 | 96?104 | Original ending / Find Your ARC, logo, black |

Three-millisecond edge tapers prevent discontinuities at music edit points. The source ending is retained, with a final mix fade at 58?60. Source file has a short natural quiet tail. It is intentional, not an accidental middle-of-film gap.

## Rights
Track title: Sparta. Creator: Arulo. Source library: Mixkit.
Source page: https://mixkit.co/free-stock-music/mood/dark/
Source media: https://assets.mixkit.co/music/370/370.mp3
Exact license: **Mixkit Stock Music Free License**.
License text: https://mixkit.co/license/modal/musicFree/
User terms: https://mixkit.co/terms/
Attribution: not required (https://mixkit.co/free-stock-music/); optional credit ?Sparta ? Arulo / Mixkit.?
Commercial status: web/social videos and online marketing ads permitted. TV/radio broadcast, CDs/DVDs and video games are excluded. Do not publish the supplied music stem as a standalone track, claim authorship, or register it in Content ID. Stems and source are private production materials for this synchronized ARC film.
Accessed: 2026-10-16. Source pages, exact license HTML, terms, candidate metadata and SHA-256 hashes are retained under `music/`.

## Picture and sound
Existing ARC Geist font, blue #5B8BEF, phone chrome, actual website screen exports and 2D shoulder body were reused. All new cuts use the selected musical grid. Phone UI changes are hard cuts inside consistent chrome. The new edit mixes wide typography, phone punch-ins, a dark spacious breakdown, an expanding network and a larger system climax. No stock footage, founder identities, 3D body, purple/copper branding, profile cards or whoosh transitions.

Music supplies the bass impacts. Additional sound is limited to one opening line tone and four short UI confirmations. The music stem remains byte-identical to its pre-picture lock; the final mix adds 2 dB and an oversampled peak limiter. The final-mix measurements and encoded stream checks are recorded in `qa/validation.json`.

## QA scope
Project typecheck completed. Full draft was decoded into sequential review sheets; text, UI states, body, graph and end card were visually inspected. Corrections included small-unit tracking, the build-muscle screen state and graph-label treatment. Final export validation and playback evidence are recorded under `qa/`.

This environment can inspect frames, waveform, spectrum and measured loudness, and can run real-time playback, but it does not provide auditory perception. Do not treat playback completion or stream validation as subjective listening approval. A human listening pass is still required to judge musical taste and mix balance on speakers/headphones.

## Rebuild
See README.md. `python scripts/music-edit.py` reproduces the locked WAV exactly; `python scripts/mix.py` rebuilds SFX and mix. `npm run typecheck`, `npm run draft`, `npm run render`. The main picture edit is `src/index.tsx`. `BEAT_MAP.json` provides edit times and frames; `TIMING_MAP.md` describes their purpose.

## Final validation results

Both exports: exactly 60.000 seconds, 1,800 frames, 30 fps; stereo AAC at 48 kHz. Full decode passed. Master: -16.73 LUFS / -1.94 dBTP. Preview: -16.76 LUFS / -1.35 dBTP. All three stems are nonzero; no sample clipping. Ending decays to near silence. Music hash matches the pre-picture lock. Audio correction preserved every encoded video packet. Typecheck passed.

Full visual playback of the same picture completed to 59.94 seconds before the final limiter correction. The final limiter changed audio only; final audio playback status is in qa/full-playback.json. Visual review sheets and corrected full-resolution frames are retained in qa/. Human auditory approval remains outstanding.
