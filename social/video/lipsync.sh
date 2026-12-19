#!/bin/sh
# Uso: sh lipsync.sh <audio.wav> <nome>   (da eseguire con il venv di SadTalker attivo; cartella lavoro ~/work)
# 1) labiale: un fotogramma su due (SUB=2), su CPU 2 core ~1,2 s di lavoro per ogni secondo di video... in pratica ~1,4 min per secondo di audio
# 2) fotogrammi a 30 fps ritagliati sull'avatar (538x1088 a x=163,y=64 della foto originale) in ~/work/avf_<nome>/
# 3) poi: node render-av.js <pagina.html> ~/work/avf_<nome> <prefisso>  e  ffmpeg concat + audio
W=$HOME/work; export TORCH_FORCE_NO_WEIGHTS_ONLY_LOAD=1 SUB=2
cd $W/SadTalker && rm -rf ../out_$2 && python inference.py --driven_audio "$1" --source_image "$(dirname "$0")/avatar-originale.jpg" --result_dir ../out_$2 --still --preprocess full --size 256 --expression_scale 1.3 --cpu
mkdir -p ../avf_$2 && ffmpeg -v error -y -i ../out_$2/*.mp4 -an -vf "crop=538:1088:163:64,setpts=2*PTS,framerate=fps=30:interp_start=0:interp_end=255:scene=100,unsharp=5:5:0.5" -q:v 2 ../avf_$2/%05d.jpg
