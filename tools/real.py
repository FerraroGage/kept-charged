"""Cuts the recorded sound effects out of their source files and packs them into audio/real.mp3.
   python3 tools/real.py DIR     where DIR holds the files named in CLIPS, from github.com/Robj1925/free-sfx-library (all CC0, see CREDITS.md)
Prints the table that js/sound.js needs. Every clip comes out equally loud, so the volumes in sound.js can be compared with each other."""
import glob, json, subprocess, sys
import numpy as np

SR, PAD = 44100, .06
#        name        file                        from   to    fade out
CLIPS = [('fizz',    'Cell_Reception_2',         1.98,  2.66, .06),
         ('fizz2',   'Cell_Reception_2',         3.14,  3.44, .05),
         ('tape',    'fs-339521',                1.08,  1.50, .12),
         ('climb',   'Ratchet_Muted_3',          0,     .50,  .05),
         ('marker',  'Thicc_Tip_Scribbles_2',    0,     .62,  .08),
         ('pen',     'Thicc_Tip_Lines_1',        0,     .24,  .08),
         ('feed',    'Ratchet_Harsh_1',          .015,  .56,  .05),
         ('rip',     'Peel_Sticker_1',           2.70,  2.86, .04),
         ('page',    'bookFlip2',                .02,   .40,  .06),
         ('page2',   'Page_Turn_1',              1.17,  1.68, .10),
         ('tug',     'Pipe_Wrench_1',            0,     .50,  .06),
         ('give',    'lock_open_01',             .26,   .58,  .06),
         ('pop',     'Spring_Loaded_Blade_2',    0,     .42,  .15),
         ('drop',    'metal_falling_01',         .095,  1.36, .12),
         ('latch',   'metalLatch',               .035,  .24,  .06),
         ('click',   'Button_-_Push_2',          0,     .15,  .04),
         ('click2',  'Button_-_Push_3',          0,     .15,  .04),
         ('key',     'Keyboard_-_Key_1',         0,     .17,  .05),
         ('key2',    'Keyboard_-_Key_4',         0,     .17,  .05),
         ('bag',     'Crinkle_Plastic_4',        1.01,  1.36, .08),
         ('peel',    'Pull_Tape_2',              .92,   1.16, .07),
         ('slide',   'cardSlide8',               .17,   .50,  .10),
         ('land',    'bookPlace1',               .02,   .27,  .06),
         ('put',     'cardPlace2',               .13,   .38,  .06),
         ('put2',    'Softcover_Tap_1',          0,     .22,  .06),
         ('mote',    'sfx100v2_glass_04',        0,     .20,  .06),
         ('mote2',   'glass_01',                 0,     .32,  .10),
         ('bulb',    'glass_02',                 0,     .33,  .10),
         ('bat',     'Swish_2',                  0,     .30,  .10),
         ('wings',   'Paper_Flutter_3',          0,     .80,  .15),
         ('smack',   'Hardcover_Tap_2',          0,     .20,  .06),
         ('thunk',   'Toolbox_Rummaging_(Sept_2021)__Good_Thunk', 0, .50, .20),
         ('lid',     'Lid_Snap',                 0,     .22,  .08)]
src, parts, table, at = sys.argv[1], [], {}, .05; parts.append(np.zeros(int(at * SR)))
for name, f, a, b, out in CLIPS:
    path = [p for p in glob.glob(src + '/*') if f in p][0]
    d = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', f'atrim={a}:{b},highpass=f=55', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    n, i, o = len(d), int(.0015 * SR), int(out * SR); d[:i] *= np.linspace(0, 1, i); d[-o:] *= np.linspace(1, 0, o) ** 1.5
    # loudness as an ear has it: the loudest 50 ms, with the deep end counting for less
    s = np.fft.rfft(d); fr = np.fft.rfftfreq(n, 1 / SR); e = np.fft.irfft(s * fr ** 2 / (fr ** 2 + 220 ** 2), n); w = int(.05 * SR); r = np.sqrt(np.convolve(e * e, np.ones(w) / w, 'same')).max()
    d *= .1 / r; pk = abs(d).max(); d = np.tanh(d / .9) * .9 if pk > .9 else d
    table[name] = [round(at, 3), round(n / SR, 3)]; gap = np.zeros(int(PAD * SR)); parts += [d, gap]; at += (n + len(gap)) / SR; print(f'{name:7} {n / SR:.2f}s peak {pk:.2f}', file=sys.stderr)
pcm = np.concatenate(parts).astype('<f4').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '96k', 'audio/real.mp3'], input=pcm, check=True)
print(json.dumps(table, separators=(',', ':')).replace('"', ''))
