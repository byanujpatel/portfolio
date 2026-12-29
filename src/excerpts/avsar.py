combined = f"{item.get('title', '')} {item.get('snippet', '')} {item.get('apply_how', '')} {item.get('source', '')}".lower()
for kw in SCAM_HEURISTIC_KEYWORDS:
    if kw in combined:
        return True, f"Demands upfront {kw.title()} — suspicious placement fee."

# Check for suspicious official claims with free email domains
if any(gov in combined for gov in ["railway", "airport", "metro", "sarkari", "govt"]) and ("@gmail.com" in combined or "@yahoo.com" in combined):
    return True, "Claims official/government role but uses unofficial free email address."

return False, ""
