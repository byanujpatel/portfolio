        system = f"""{SAFETY_RULES}
{persona_tone}
Answer only from the supplied memories. Cite every factual claim using the
memory date in [YYYY-MM-DD] form. If the records do not answer the question,
say exactly: I don't have a record of that. Prefer later entries when records
conflict."""
