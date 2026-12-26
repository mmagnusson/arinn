# Practice voices

Makes the practice audio in `content/audio/practice/` with free Icelandic
voices. The app ships the finished MP3s, so it needs no voice engine, no
connection and no per-use fee.

- Lines: `<voice>-<line>-n.mp3` (normal) and `-s.mp3` (slow). Line ids are in
  `lines.py`.
- Single words: `w-<word>.mp3`, looked up in `content/audio/words.json`.
- Two voices: `salka` (a woman) and `steinn` (a man). His verses, names and words
  sit in `practice/steinn/` under the same names. Record both when a text changes.

## Run it

1. `pip install piper-tts onnxruntime soundfile numpy`, and install ffmpeg.
2. Download and unpack `vits-piper-is_IS-salka-medium` and
   `vits-piper-is_IS-steinn-medium` from the `tts-models` release of
   k2-fsa/sherpa-onnx on GitHub, into this folder. Don't commit them.
3. `python build.py` for the phrases, prayer and words
4. `python verses_audio.py` for the daily verses. It also writes
   `content/audio/verse-cues.json`, the start and end of each line in seconds
5. `python names.py` for the powers, runes, feasts and weekdays
6. Steps 4 and 5 again with `steinn` after the script name, for the man's voice

## How the text is prepared

Icelandic letter sounds, with a vowel added before a final r after a consonant
(dagr is read "dagur"), as Icelanders do. `gen.py` and `lines.py` correct a few
words the engine gets wrong. The weakest word is *frændr*.

## Credit

Voices trained on Talrómur 1, Reykjavík University, CC BY 4.0,
http://hdl.handle.net/20.500.12537/104. Show this credit in the app.
