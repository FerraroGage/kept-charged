#!/bin/sh
# The man on the voicemail: a computer voice, slowed down and put behind a wall. Needs mespeak in ../npm and ffmpeg.
cd "$(dirname "$0")/.." && NODE_PATH="${NPM:-../npm}/node_modules" node tools/voice.cjs /tmp/vm.wav >/dev/null
ffmpeg -y -loglevel error -i /tmp/vm.wav -af "asetrate=22050*0.8,aresample=22050,highpass=f=150,lowpass=f=1300,aecho=0.8:0.55:55|120|210:0.4|0.28|0.18,adelay=500,apad=pad_dur=1.2,volume=1.7" -ac 1 -b:a 48k audio/voicemail.mp3
