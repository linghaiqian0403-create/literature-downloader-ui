function extractJsonText(outputText) {
  const trimmed = outputText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);

  if (fencedMatch) {
    return fencedMatch[1].trim();
  }

  return trimmed;
}

async function invokeJson(config, prompt, fetchImpl = fetch) {
  const response = await fetchImpl(`${config.baseUrl}/responses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      input: prompt,
    }),
  });

  if (!response.ok) {
    throw new Error(`llm request failed: ${response.status}`);
  }

  const payload = await response.json();

  if (typeof payload.output_text !== 'string' || payload.output_text.trim() === '') {
    throw new Error('llm response missing output_text');
  }

  try {
    return JSON.parse(extractJsonText(payload.output_text));
  } catch (_error) {
    throw new Error('llm response output_text is not valid JSON');
  }
}

module.exports = {
  extractJsonText,
  invokeJson,
};
