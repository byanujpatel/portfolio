_NAME = r"[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?"
SCRUBS = [
    (r"[\w.+-]+@[\w-]+\.[\w.]+", "[removed]", "an email address"),
    (r"\+?\d[\d\s-]{7,}\d", "[removed]", "a phone number"),
    (r"\b(?:room|flat|roll|hostel room|apartment|apt)\s*(?:no\.?|number)?\s*#?\d+[A-Za-z]?\b", "my room", "a room number"),
    (rf"\b{_TITLE}\s+{_NAME}", "someone", "a name"),
    (rf"\b(?:I am|I'm|my name is|this is)\s+{_NAME}\b", "I am a resident", "your name"),
]
