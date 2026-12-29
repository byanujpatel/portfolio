super().__init__(
    instructions=VANI_SYSTEM_INSTRUCTIONS,
    tools=[add_vocab_note, create_flashcard, update_student_level],
    vad=silero.VAD.load(),
    stt=sarvam.STT(
        language="unknown",
        model="saaras:v3",
        mode="transcribe",
        flush_signal=True,
    ),
    llm=sarvam.LLM(model="sarvam-105b"),
    tts=sarvam.TTS(
        target_language_code="hi-IN",
        model="bulbul:v3",
        speaker="pooja",
    ),
)
