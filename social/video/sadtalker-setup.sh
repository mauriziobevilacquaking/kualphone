#!/bin/sh
# Installa SadTalker (labiale) su una macchina nuova, solo CPU, Python 3.13. ~10 minuti.
# Rete: bastano PyPI e GitHub (download.pytorch.org e releases.astral.sh NON servono).
set -e
W=${1:-$HOME/work}; mkdir -p $W && cd $W
git clone --depth 1 https://github.com/OpenTalker/SadTalker && cd SadTalker
git apply "$(dirname "$0")/sadtalker.patch" 2>/dev/null || git apply /home/claude/kualphone/social/video/sadtalker.patch
uv venv --python 3.13 .venv && . .venv/bin/activate
uv pip install torch torchvision numpy scipy librosa face_alignment imageio imageio-ffmpeg pydub kornia tqdm yacs pyyaml joblib scikit-image safetensors av opencv-python-headless numba resampy audioop-lts filterpy kokoro-onnx soundfile
uv pip install facexlib --no-deps
mkdir -p checkpoints gfpgan/weights
B=https://github.com/OpenTalker/SadTalker/releases/download/v0.0.2-rc
for f in mapping_00109-model.pth.tar mapping_00229-model.pth.tar SadTalker_V0.0.2_256.safetensors; do curl -sL --fail -o checkpoints/$f $B/$f; done
curl -sL --fail -o gfpgan/weights/alignment_WFLW_4HG.pth https://github.com/xinntao/facexlib/releases/download/v0.1.0/alignment_WFLW_4HG.pth
curl -sL --fail -o gfpgan/weights/detection_Resnet50_Final.pth https://github.com/xinntao/facexlib/releases/download/v0.1.0/detection_Resnet50_Final.pth
# voce italiana Kokoro
mkdir -p ../tts && cd ../tts
R=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
curl -sL --fail -o kokoro.onnx $R/kokoro-v1.0.onnx; curl -sL --fail -o v.bin $R/voices-v1.0.bin
