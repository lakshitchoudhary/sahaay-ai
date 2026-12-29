"""Decode a short, mono 16 kHz WAV recording with multilingual Whisper Tiny."""

from hashlib import sha256
from pathlib import Path
from io import BytesIO
import wave
import tempfile
import numpy as np
import requests
from pywhispercpp.model import Model

MODEL = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin"
DIGEST = "be07e048e1e599ad46341c8d2a135645097a538221678b7acdd1b1919c6e1b21"


def transcribe(raw, language):
    with wave.open(BytesIO(raw)) as wav:
        if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) != (
            1,
            2,
            16000,
        ) or wav.getnframes() > 16000 * 65:
            raise ValueError("Expected a short 16 kHz recording")
        audio = (
            np.frombuffer(wav.readframes(wav.getnframes()), dtype="<i2").astype(
                np.float32
            )
            / 32768
        )
    path = Path(tempfile.gettempdir()) / "ggml-tiny.bin"
    if not path.exists():
        response = requests.get(MODEL, timeout=45)
        response.raise_for_status()
        if sha256(response.content).hexdigest() != DIGEST:
            raise OSError("Model integrity check failed")
        with tempfile.NamedTemporaryFile(delete=False, dir=path.parent) as tmp:
            tmp.write(response.content)
        Path(tmp.name).replace(path)
    model = Model(str(path), n_threads=2, print_progress=False, print_realtime=False)
    return " ".join(
        s.text.strip() for s in model.transcribe(audio, language=language)
    ).strip()
