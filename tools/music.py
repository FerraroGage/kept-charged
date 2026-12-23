"""Turns cynicmusic's piano piece into the quiet music under the game: slower, darker, and as if it is coming from another room of the hall.
Usage: python3 music.py path/to/music.ogg"""
import sys, os, subprocess, numpy as np
from scipy.signal import fftconvolve, butter, sosfiltfilt
SR = 32000; SLOW = .8
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-af', f'volume=0.7,asetrate={int(44100 * SLOW)},aresample={SR}', '-f', 'f32le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.float32).astype(np.float64); r = np.random.default_rng(4)
x = sosfiltfilt(butter(1, 1500, 'low', fs=SR, output='sos'), sosfiltfilt(butter(1, 110, 'high', fs=SR, output='sos'), x))
n = int(SR * 4.2); t = np.arange(n) / SR; ir = r.normal(0, 1, n) * np.exp(-t * 1.75); ir = sosfiltfilt(butter(1, 1300, 'low', fs=SR, output='sos'), ir); ir *= np.clip(t / .03, 0, 1); ir /= np.sqrt((ir ** 2).sum())
x = np.concatenate([x, np.zeros(n)]); wet = fftconvolve(x, ir)[:len(x)]; y = x * .5 + wet * .75
g = np.sqrt(np.convolve(y ** 2, np.ones(SR * 3) / (SR * 3), 'same')); y *= (g.max() / (g + g.max() * .25)) ** .5                    # evens out the loud half
T = len(y); f = np.ones(T); a, b = SR * 5, SR * 9; f[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2; f[-b:] = np.cos(np.linspace(0, np.pi / 2, b)) ** 2; y *= f
y *= .1 / np.sqrt((y ** 2).mean()); y = np.tanh(y * 1.1) / 1.1; print('seconds', T / SR, 'peak', abs(y).max(), 'rms', np.sqrt((y ** 2).mean()))
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../audio/'); os.makedirs(out, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', out + 'night.mp3'], input=y.astype(np.float32).tobytes(), check=True)
