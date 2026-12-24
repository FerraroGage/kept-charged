// The test menu is written in lab/menu.js, which is never put in the repo, and packed into js/lab.bin, which is.
//   node tools/lab.mjs pack <code>    after changing the menu, or adding pictures, sounds or words
//   node tools/lab.mjs open <code>    gets lab/menu.js back out of js/lab.bin
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { webcrypto as C } from 'node:crypto'; import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(import.meta.dirname, '..'), BIN = ROOT + '/js/lab.bin', SRC = ROOT + '/lab/menu.js', [, , what, ...words] = process.argv, code = words.join('').toLowerCase().replace(/[^a-z0-9]/g, '');
if (!/^(pack|open)$/.test(what) || !code) { console.log('node tools/lab.mjs pack|open <code>'); process.exit(1); }
const old = fs.existsSync(BIN) ? fs.readFileSync(BIN) : null, salt = old ? old.subarray(0, 16) : C.getRandomValues(new Uint8Array(16));
const bits = await C.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, await C.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']), 256), key = await C.subtle.importKey('raw', bits, 'AES-GCM', false, ['encrypt', 'decrypt']);
const unpack = async () => zlib.gunzipSync(Buffer.from(await C.subtle.decrypt({ name: 'AES-GCM', iv: old.subarray(16, 28) }, key, old.subarray(28)))).toString();
if (old) try { await unpack(); } catch { console.log('That is not the code this file was packed with.'); process.exit(1); }
if (what === 'open') { fs.mkdirSync(ROOT + '/lab', { recursive: true }); fs.writeFileSync(SRC, (await unpack()).replace(/\n+\/\*FILES\*\/[\s\S]*$/, '\n')); console.log('lab/menu.js'); process.exit(); }
/* every picture, video and sound there is, and what is said from inside the code */
const all = execFileSync('git', ['ls-files', '-co', '--exclude-standard', 'img', 'cases', 'audio', 'phones'], { cwd: ROOT }).toString().split('\n').filter((f) => /\.(webp|png|jpg|mp4|mp3|svg)$/.test(f) && !/^img\/emoji/.test(f) && fs.existsSync(ROOT + '/' + f)).map((f) => [f, Math.round(fs.statSync(ROOT + '/' + f).size / 1024)]);
const said = []; for (const f of fs.readdirSync(ROOT + '/js').filter((x) => x.endsWith('.js') && x !== 'lab.js')) for (const m of fs.readFileSync(`${ROOT}/js/${f}`, 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { const t = m[1].replace(/\\u\{?([0-9a-f]{4,5})\}?/gi, (_, c) => String.fromCodePoint(parseInt(c, 16))).replace(/\\'/g, '\u2019'); if (/^[\u201c[A-Za-z].*[a-z]{2,} [a-z\u2019]+/.test(t) && t.split(' ').length > 2 && !/[{}<>;=]|^\.|px|--|\.\w+ \.|[a-z]\.[a-z]+ /.test(t)) said.push([f, t]); }
const js = fs.readFileSync(SRC, 'utf8').replace(/\n\/\*FILES\*\/[\s\S]*$/, '\n') + `\n/*FILES*/const ALL = ${JSON.stringify(all)}, SAID = ${JSON.stringify(said)};\n`, iv = C.getRandomValues(new Uint8Array(12));
fs.writeFileSync(BIN, Buffer.concat([salt, iv, Buffer.from(await C.subtle.encrypt({ name: 'AES-GCM', iv }, key, zlib.gzipSync(js, { level: 9 })))])); console.log(`js/lab.bin, ${Math.round(fs.statSync(BIN).size / 1024)} KB, ${all.length} files, ${said.length} lines from the code`);
