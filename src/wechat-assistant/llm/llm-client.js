function extractJsonText(outputText) {
  const trimmed = outputText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);

  if (fencedMatch) {
    return fencedMatch[1].trim();
  }

  return trimmed;
}

function extractResponseOutputText(payload) {
  if (typeof payload.output_text === 'string' && payload.output_text.trim() !== '') {
    return payload.output_text;
  }

  if (!Array.isArray(payload.output)) {
    return null;
  }

  for (const item of payload.output) {
    if (!item || !Array.isArray(item.content)) {
      continue;
    }

    for (const contentItem of item.content) {
      if (contentItem && contentItem.type === 'output_text' && typeof contentItem.text === 'string') {
        const text = contentItem.text.trim();
        if (text !== '') {
          return contentItem.text;
        }
      }
    }
  }

  return null;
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
  const outputText = extractResponseOutputText(payload);

  if (typeof outputText !== 'string' || outputText.trim() === '') {
    throw new Error('llm response missing output_text');
  }

  try {
    return JSON.parse(extractJsonText(outputText));
  } catch (_error) {
    throw new Error('llm response output_text is not valid JSON');
  }
}

module.exports = {
  extractJsonText,
  extractResponseOutputText,
  invokeJson,
};
