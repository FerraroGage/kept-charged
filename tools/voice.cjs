// Makes the voicemail on the 2014 phone: a man, close, through a bad line. Run: NODE_PATH=../npm/node_modules node tools/voice.cjs out.wav
const m = require('mespeak'); m.loadConfig(require('mespeak/src/mespeak_config.json')); m.loadVoice(require('mespeak/voices/en/en-rp.json'));
require('fs').writeFileSync(process.argv[2], Buffer.from(m.speak('Curtis.  ,  ,  Do leave that.  ,  It is a delicate instrument.', { rawdata: 'array', pitch: 14, speed: 104, variant: 'm7', wordgap: 7, amplitude: 90 })));
