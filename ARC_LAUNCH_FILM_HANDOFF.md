# ARC launch film - production handoff

Created 16 October 2026. A new 60-second launch edition in `video/arc-launch/`. The previous approved cinematic intro and its licensed Machina mix remain in `video/arc-intro/`.

## Delivery

- `deliverables/ARC_LAUNCH_FILM_MASTER.mov`: 1920x1080, 30fps, 60 seconds, ProRes 422 HQ / 10-bit YUV encoding from rendered PNG frames, stereo PCM audio.
- `deliverables/ARC_LAUNCH_FILM_MASTER.mp4`: full-HD H.264, slow preset / CRF 15, 320kbps AAC, fast-start.
- `deliverables/ARC_LAUNCH_FILM_PREVIEW.mp4`: 1280x720 H.264, slow preset / CRF 23, 192kbps AAC, fast-start.
- `deliverables/ARC_LAUNCH_FILM_POSTER.png`: ARC product reveal.
- `deliverables/ARC_LAUNCH_SOURCE.zip`: complete editable project, original music composition code, sound-design code, exported product assets, reference components, fonts and notices. Dependencies, render caches, QA premaster WAVs and final video exports are excluded.
- `deliverables/audio/ARC_MUSIC_STEM.wav`, `ARC_SOUND_DESIGN_STEM.wav`, `ARC_FINAL_MIX.wav`: 60-second, stereo, 48kHz, 24-bit WAV files.
- `deliverables/media-report.json` and `SHA256SUMS.txt`: final technical validation and delivery hashes.

The draft file is a QA artifact, not the delivery master.

## Direction

LIFE CHANGES. ARC CHANGES WITH YOU.

The existing ARC wordmark, Geist typeface, near-black / graphite / steel palette, exact #5B8BEF accent, ARC curves, physical phone, product UI and shoulder body SVG establish the identity. The problem moves faster than the rigid plan. The first musical drop reveals ARC; a rhythmic adaptation sequence proves time, place, body and goals. Drums disappear for Day 200. The film then rebuilds through four modules and expands into the larger wellness system.

The new edit uses an earlier opening hook, a quicker product arrival, beat-grid adaptation changes, a 10-minute UI punch-in at 24.5 seconds, stronger module holds, a dedicated five-second network climax and a compact final resolution. It is composed from independent elements rather than screen-recorded website footage. No stock people, new identity, 3D anatomy, purple gradients, template wipes or particle effects.

## Picture and music timeline

| Time | Directed picture | Musical development |
| --- | --- | --- |
| 0-6 | Partial ARC curve; EVERY BODY HAS AN ARC; wordmark glimpse | Sparse low tone and suspended pads; no drums |
| 6-14 | Static-plan thesis; six moving circumstances; life / fitness change | Filtered-feeling sparse hats, restrained half-time percussion and bass; brief pre-drop gap |
| 14-20 | ARC phone reveal, BUILT AROUND CHANGE, tighter framing at 17 | First controlled bass/drum entry; wider harmonic texture |
| 20-36 | 60 min / gym; meeting and 10 min; travel and hotel/home; shoulder/pressing pause; muscle to 10K | Most sustained rhythmic section, syncopated bass, short hat variations and melodic motif |
| 36-43 | Two spacious Day 1 / Day 200 statements | Drums, bass and regular motif stop; exposed harmony and two sparse notes |
| 43-50 | TRAIN (43), NOURISH (45), RECOVER (47), PROGRESS (48.5) | Percussion/bass re-enter at reduced weight and rebuild |
| 50-55 | FITNESS IS FRAGMENTED; seven nodes connect into ARC; app/interface then ARC/system | Second controlled drop and strongest rhythmic pattern |
| 55-60 | FIND YOUR ARC; change copy; final ARC lockup at 58.4; black | Brief momentum, drums out at 58, final low accent at 58.5, natural tail and fade |

Frame rate is constant 30fps (1800 frames). Scene cut points live in `EDIT` in `src/index.tsx`. Phone content transitions are exclusive: the outgoing layer disappears before the incoming layer appears. Its physical chrome stays consistent. The brief's typographic story is retained and the phone/graph/body are recomposed for film.

## Original music and rights provenance

Track title: **ARC / Adaptive**. Composed specifically for this film as an original code-authored instrumental, implemented in `scripts/compose-score.py`.

No connected music-generation tool was exposed in this chat. The score was authored with deterministic musical sequencing and synthesized instruments, not represented as a Runway or other service generation. There is no licensed commercial song, downloaded music, sampled recording, vocal, lyric or artist imitation in this edition. No third-party music attribution or stock-music payment is required for these synthesized source materials. No claim of exclusive copyright registration is made.

The composition is 120 BPM with half-time percussion, in an F-minor harmonic language: F minor/add9, Db major7, Ab add9 and Eb suspended harmony. An original recurring note pattern ties the sections together. Sound synthesis includes detuned harmonic pads, FM plucks, pitched bass with harmonics for smaller speakers, synthesized kicks, filtered-noise snares and hi-hats, and quiet stereo delay taps. The arrangement and cue map are in `public/audio/score-map.json`.

The score is a real musical stem with pitched harmony, melody, bass and percussion; it is not the old silent placeholder or a sound-design-only mix. The earlier intro's Machina recording is not included or used.

Geist is the existing supplied font; its SIL Open Font License is included as `public/assets/OFL.txt`. ARC branding/product assets are reused from the supplied project; source references and existing capture provenance are included.

## Sound and mix

Sound design is limited to eight low accents, four drawn-line tones and eight soft UI confirmations. No repeated transition whooshes or air passes. The score carries the momentum.

The score and sound-design stems are mixed with a 28Hz high-pass, measured fixed-gain loudness adjustment, and oversampled lookahead limiting. Fixed gain preserves the quiet breakdown rather than lifting every scene to equal loudness. The final mix measures approximately **-15.04 LUFS integrated / -1.50 dBTP** before video encoding. Separate 24-bit stems are supplied; MOV PCM is 16-bit and MP4 delivery uses AAC. The final 1.5-second musical decay plus a short terminal fade prevents a hard audio boundary.

## Rebuilding / editing

Requirements: Node 22, Python with NumPy, FFmpeg/ffprobe on PATH, and a Chromium browser. Default rendering uses installed Edge on Windows. Override `ARC_RENDER_BROWSER` for another executable. The local node_modules junction reuses the existing video dependencies; it is not in the archive. A fresh checkout uses `npm.cmd ci` with the included lockfile.

```powershell
cd video/arc-launch
npm.cmd ci
npm.cmd run audio
npm.cmd run typecheck
npm.cmd run stills
npm.cmd run draft
npm.cmd run render
python scripts/verify-delivery.py
```

`npm.cmd run studio` opens the editable timeline. Edit `src/index.tsx` for shot timing, composition, UI states and typography; `src/style.css` for film styling; `scripts/compose-score.py` for score notes, instruments, arrangement and accents. Rebuild audio before picture rendering when the score changes. Rendering uses port 3112 and three browser workers, independent of the website server. Final H.264 encoding uses four threads.

Captured phone content is already included, so ordinary rendering does not recapture the site. `scripts/prepare-assets.mjs` and the frozen `references/website` component snapshot allow later source-based recapture. The exact 2D body SVG is the website concept asset; no production medical or anatomical asset is implied.

## QA and practical limits

The complete draft was played in real time and inspected across 120 half-second timeline samples, plus 28 large keyframes. Main copy, phone state ownership, body/shoulder mapping, network labels and the final lockup were reviewed. The phone close-up deliberately crops the outer device while keeping its 10-minute UI prominent. The quiet 36-43-second statement is intentional pacing contrast.

Final validation is recorded in `deliverables/media-report.json`: full decode, stream metadata, exact duration/frame count, non-silent score and mix, peak headroom, mono small-speaker-band signal, and end-black/fade checks. Full final playback evidence is in `qa/final-playback.json`.

The agent can inspect images and measure audio, but cannot hear this computer's audio output. Real-time playback is therefore not represented as subjective listening approval. Phone-speaker and headphone listening remain human review items. No website behavior was changed or deployed for this film.
