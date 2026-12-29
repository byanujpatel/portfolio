const genericResponse = await activeAi.models.generateContent({
  model: "gemini-3.5-flash",
  contents: matchQuery,
  config: {
    tools: [{ googleSearch: {} }],
    responseMimeType: "application/json",
    responseSchema: {
