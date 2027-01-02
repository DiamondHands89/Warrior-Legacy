#!/usr/bin/env python3
"""Speaks every line of the game that has no recording yet, with Kokoro (open weights, Apache 2.0), which runs on an ordinary computer.

    node tools/voice.mjs lines lines.json
    python tools/voice/make.py lines.json <folder with the model> [--only=maeve,narr] [--list] [--to=another folder]
    node tools/voice.mjs

Needs: pip install kokoro-onnx soundfile sherpa-onnx, and ffmpeg with rubberband. The model files are `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the
releases of thewh1teagle/kokoro-onnx on GitHub. With `asr/` next to them (sherpa-onnx-whisper-base.en, from the releases of k2-fsa/sherpa-onnx), every recording is
listened to, and made again in a slightly different way when the words cannot be made out.
"""
import json, os, re, subprocess, sys, zlib
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / 'public/voice'; SR = 24000
GB, US = 'en-gb', 'en-us'
# Who sounds like what: the voices that are mixed and how much of each, then the speed, how many half-tones higher or lower, and the accent.
CAST = {
  'narr': ({'bm_george': .65, 'bm_fable': .35}, .96, 0, GB),
  'maeve': ({'bf_isabella': .55, 'bf_emma': .45}, .94, -1.8, GB), 'pell': ({'am_puck': .6, 'bm_fable': .4}, 1.05, .8, GB), 'dobbin': ({'bm_daniel': .7, 'am_echo': .3}, 1.06, 1, GB), 'hob': ({'am_santa': .45, 'bm_lewis': .55}, .95, -.5, GB),
  'gentle': ({'bm_lewis': .7, 'am_onyx': .3}, .78, -2, GB), 'anselm': ({'bf_emma': .7, 'af_nicole': .3}, .88, -1, GB), 'wren': ({'bf_lily': .6, 'af_sky': .4}, 1, 5.2, GB), 'marda': ({'bf_isabella': .5, 'af_alloy': .5}, 1, -2.4, GB),
  'sera': ({'bf_lily': .5, 'af_bella': .5}, 1.06, .3, GB), 'brannoc': ({'bm_lewis': .6, 'am_onyx': .4}, .93, -1.2, GB), 'isolde': ({'bf_emma': .55, 'af_heart': .45}, .95, 0, GB), 'corvane': ({'bf_alice': .5, 'af_kore': .5}, 1.03, -1.2, GB), 'eskil': ({'am_michael': .55, 'bm_fable': .45}, .98, 0, GB),
  'oressa': ({'af_heart': .5, 'bf_isabella': .5}, .9, -1.6, GB), 'kharuun': ({'am_onyx': .6, 'im_nicola': .4}, .9, -2, GB), 'sill': ({'am_liam': .5, 'bm_fable': .5}, .93, .3, GB), 'maelis': ({'af_bella': .55, 'ff_siwis': .45}, .97, .2, GB), 'dray': ({'am_fenrir': .7, 'am_onyx': .3}, .95, -2, GB), 'ithe': ({'bf_alice': .5, 'bm_daniel': .5}, .95, 0, GB),
  'first': ({'af_nicole': .6, 'bf_lily': .4}, .86, 1, GB), 'oldest': ({'bf_isabella': .5, 'am_santa': .5}, .82, -3.4, GB), 'aldric': ({'bm_lewis': .5, 'bm_george': .5}, .84, -1.6, GB), 'anders': ({'am_michael': .6, 'bm_george': .4}, .92, -.6, GB),
  'ostler': ({'af_alloy': .5, 'bf_isabella': .5}, .96, -2.6, GB), 'rusk': ({'af_nova': .6, 'ef_dora': .4}, 1.06, 0, GB), 'veshna': ({'bf_alice': .6, 'af_nicole': .4}, 1, -.6, GB), 'halvard': ({'am_onyx': .5, 'am_fenrir': .5}, .9, -2.2, GB), 'floki': ({'am_onyx': .5, 'am_fenrir': .5}, .9, -2.2, GB),
  'halloran': ({'af_sarah': .5, 'bf_alice': .5}, 1, -.8, GB), 'morrow': ({'bm_daniel': .55, 'am_echo': .45}, .91, -.3, GB), 'osric': ({'am_santa': .5, 'am_adam': .5}, 1.02, -.5, GB), 'odile': ({'af_jessica': .5, 'ff_siwis': .5}, 1.06, .6, GB), 'teague': ({'bf_isabella': .5, 'af_sarah': .5}, .95, -3, GB),
  'sabela': ({'ef_dora': .45, 'bf_isabella': .55}, .95, -1.6, GB), 'ysolt': ({'ff_siwis': .4, 'af_kore': .6}, .93, -.6, GB), 'tam': ({'bm_george': .55, 'im_nicola': .45}, .9, -.8, GB), 'dunla': ({'bf_emma': .5, 'af_alloy': .5}, .97, -2, GB), 'tansy': ({'bf_lily': .7, 'af_sky': .3}, 1.02, 3.6, GB), 'aksel': ({'bm_fable': .5, 'am_santa': .5}, .9, .6, GB),
  'hero1': ({'bf_emma': 1}, 1, 0, GB), 'hero2': ({'af_bella': 1}, 1.04, 0, US), 'hero3': ({'af_heart': 1}, .98, .3, US), 'hero4': ({'af_kore': .5, 'bf_isabella': .5}, .94, -2, GB),
  'hero5': ({'bm_fable': .75, 'bm_daniel': .25}, 1, .6, GB), 'hero6': ({'am_michael': 1}, 1, -.5, US), 'hero7': ({'am_puck': 1}, 1.05, 1.9, US), 'hero8': ({'am_fenrir': .5, 'bm_lewis': .5}, .94, -2, GB),
}
WOMEN = ['bf_emma', 'bf_isabella', 'bf_alice', 'bf_lily', 'af_sarah', 'af_kore', 'af_nova', 'af_alloy', 'af_aoede', 'af_river', 'af_jessica', 'af_sky']; MEN = ['bm_george', 'bm_fable', 'bm_lewis', 'bm_daniel', 'am_michael', 'am_puck', 'am_fenrir', 'am_echo', 'am_eric', 'am_liam', 'am_adam', 'am_santa']
def cast(who, p):
  """Everybody without a voice of their own above gets one that follows from who they are, and always the same one."""
  if who in CAST: return CAST[who]
  h = zlib.crc32(who.encode()); L = WOMEN if p.get('fem') else MEN; a, b = L[h % 12], L[(h // 12) % 11]; b = b if b != a else L[11 if a != L[11] else 10]; w = .4 + (h // 200 % 3) * .1
  return ({a: w, b: 1 - w}, (.9 if p.get('old') else .97) + (h // 700 % 5) * .025, (h // 3500 % 5 - 2) * .5 - (1.2 if p.get('bulk', 1) > 1.15 else 0) + (3 if p.get('scale', 1) < .8 else 0), GB)
# Names that it reads wrongly, by how they are meant to sound
SAY = {'Hm': 'hˈəm', 'Isolde': 'ɪzˈɒldə', 'Maelis': 'mˈeɪlɪs', 'Kharuun': 'kəɹˈuːn', 'Ysolt': 'ˈɪsɒlt', 'Oressa': 'ɒɹˈɛsə', 'Sera': 'sˈɛɹə', 'Sabela': 'səbˈɛlə', 'Highperch': 'hˈaɪpɜːtʃ', 'Concord': 'kˈɒŋkɔːd', 'Odile': 'əʊdˈiːl', 'Cenk': 'dʒˈɛŋk', 'Inge': 'ˈɪŋə', 'Aubin': 'ˈəʊbɪn', 'Linnea': 'lɪnˈeɪə', 'Halloran': 'hˈaləɹən', 'Tolley': 'tˈɒli', 'Teo': 'tˈeɪəʊ', 'Ysmay': 'ˈɪzmeɪ', 'Lotte': 'lˈɒtə', 'Hollowmere': 'hˈɒləʊmˌiə'}
NUM = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); TENS = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
def words(t):
  def num(m):
    n = int(m.group().replace(',', '')); f = lambda n: NUM[n] if n < 20 else TENS[n // 10] + (' ' + NUM[n % 10] if n % 10 else '') if n < 100 else NUM[n // 100] + ' hundred' + (' and ' + f(n % 100) if n % 100 else '') if n < 1000 else f(n // 1000) + ' thousand' + ((' ' if n % 1000 > 99 else ' and ') + f(n % 1000) if n % 1000 else ''); return f(n)
  t = re.sub(r'\d[\d,]*', num, t); return re.findall(r"[a-z]+", t.lower().replace('’', '').replace("'", '').replace('-', ' '))
def wrong(a, b):
  """How much of a line was not understood: the letters that differ, so that an odd spelling of a name counts for little."""
  a, b = ''.join(words(a)), ''.join(words(b)); D = list(range(len(b) + 1))
  for i, x in enumerate(a, 1):
    p, D[0] = D[0], i
    for j, y in enumerate(b, 1): p, D[j] = D[j], min(D[j] + 1, D[j - 1] + 1, p + (x != y))
  return D[-1] / max(1, len(a))

def main():
  args = [a for a in sys.argv[1:] if not a.startswith('--')]; W = json.load(open(args[0])); home = Path(args[1]); opt = lambda k: next((a.split('=', 1)[1] for a in sys.argv if a.startswith(f'--{k}=')), None); only = opt('only'); part = [int(x) for x in (opt('part') or '0/1').split('/')]
  jobs = [(f, l) for l in W['lines'] for f in (W['heroes'] if l['who'] == 'hero' else [l['who']])]; jobs = [(f, l, OUT / f / (l['id'].split('/')[1] + '.mp3')) for f, l in jobs if not only or f in only.split(',')]; to = Path(opt('to') or OUT); jobs = [(f, l, p, to / p.relative_to(OUT)) for f, l, p in jobs]; todo = [(f, l, q) for f, l, p, q in jobs if not p.exists() and not q.exists()]; todo = [j for i, j in enumerate(todo) if i % part[1] == part[0]]
  if '--list' in sys.argv:
    for f in sorted({j[0] for j in jobs}): print(f, cast(f, W['people'].get(f, {})))
    return
  import onnxruntime as rt; from kokoro_onnx import Kokoro; import soundfile as sf
  so = rt.SessionOptions(); so.intra_op_num_threads = int(opt('threads') or 2); k = Kokoro.from_session(rt.InferenceSession(str(home / 'kokoro-v1.0.onnx'), so, providers=['CPUExecutionProvider']), str(home / 'voices-v1.0.bin')); ears = None
  if (home / 'asr').exists():
    import sherpa_onnx; d = next((home / 'asr').glob('sherpa*')); ears = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(next(d.glob('*encoder.int8.onnx'))), decoder=str(next(d.glob('*decoder.int8.onnx'))), tokens=str(next(d.glob('*tokens.txt'))), num_threads=int(opt('threads') or 2), language='en', task='transcribe')
  fix = {}
  def phon(t, lang):
    t = t.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"').replace('—', ', ').replace('–', ', ').replace(' / ', ', '); q = k.tokenizer.phonemize(t, lang)
    for n, s in SAY.items():
      if n in t: q = re.sub(fix.setdefault((n, lang), '[ˈˌ]?' + '[ˈˌ]?'.join(re.escape(c) for c in re.sub('[ˈˌ]', '', k.tokenizer.phonemize(n, lang).strip()))), s, q)
    return q
  def hear(a):
    s = ears.create_stream(); s.accept_waveform(SR, np.concatenate([a, np.zeros(SR // 2, np.float32)])); ears.decode_stream(s); return s.result.text
  log = open(home / f'log{part[0]}.txt', 'a'); import time; t0 = time.time()
  def speak(f, t, go):
    mix, speed, tone, lang = cast(f, W['people'].get(f, {})); style = sum(k.get_voice_style(v) * w for v, w in mix.items()); v = speed * [1, .95, 1.04, .9][go]; A = []
    # Long lines are spoken in pieces of a few sentences, since it hurries when it is given too much at once
    bits = []
    for s in re.split(r'(?<=[.!?…])\s+', t):
      if bits and len(bits[-1]) + len(s) < 230: bits[-1] += ' ' + s
      else: bits.append(s)
    for b in bits:
      q = phon(b, lang); q = q.rstrip('.') + '...' if go == 2 else q; a, _ = k.create(q, voice=style, speed=v, lang=lang, is_phonemes=True, trim=True); A += [a.astype(np.float32), np.zeros(int(SR * .24), np.float32)]
    return np.concatenate(A[:-1])
  good = lambda t, w: w < (.12 if len(words(t)) > 4 else .25)
  def write(f, l, p, a, w):
    tone = cast(f, W['people'].get(f, {}))[2]; p.parent.mkdir(parents=True, exist_ok=True); tmp = home / f'tmp{part[0]}.wav'; sf.write(tmp, a, SR)
    af = ([f'rubberband=pitch={2 ** (tone / 12):.5f}:formant=shifted:pitchq=quality'] if tone else []) + ['highpass=f=70', 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.03', 'areverse', 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.09', 'areverse']
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', ','.join(af), '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], capture_output=True, check=True).stdout; x = np.frombuffer(raw, np.float32).copy()
    # Everybody equally loud, going by the parts where they speak
    fr = np.sqrt(np.convolve(x * x, np.ones(480) / 480, 'same') + 1e-9); x *= .115 / np.sqrt(np.mean(x[fr > fr.max() * .12] ** 2) + 1e-9); x = np.tanh(x / .9) * .9
    q = p.with_suffix('.part'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', '-id3v2_version', '0', '-f', 'mp3', str(q)], input=x.astype(np.float32).tobytes(), check=True); os.replace(q, p)
    log.write(f'{w:.2f}\t{f}\t{l["id"]}\t{len(x) / SR:.1f}\t{l["text"]}\n'); log.flush()
  def settle(G):
    """Listens to several lines in one go, which takes no longer than one. Only when something is amiss is each heard by itself, and made again if need be."""
    if ears and len(G) > 1 and wrong(' '.join(l['text'] for _, l, _, _ in G), hear(np.concatenate([x for *_, a in G for x in (a, np.zeros(int(SR * .5), np.float32))]))) < .025: [write(f, l, p, a, 0) for f, l, p, a in G]; return
    for f, l, p, a in G:
      best = (wrong(l['text'], hear(a)) if ears else 0, a)
      for go in (1, 2, 3):
        if good(l['text'], best[0]): break
        a = speak(f, l['text'], go); w = wrong(l['text'], hear(a)); best = (w, a) if w < best[0] - .02 else best
      write(f, l, p, best[1], best[0])
  G, long = [], 0
  for n, (f, l, p) in enumerate(todo):
    a = speak(f, l['text'], 0)
    if long + len(a) / SR > 24: settle(G); G, long = [], 0
    G.append((f, l, p, a)); long += len(a) / SR + .5
    if n % 50 == 0: print(f'{n + 1} of {len(todo)}, {time.time() - t0:.0f}s', flush=True)
  if G: settle(G)
main()
