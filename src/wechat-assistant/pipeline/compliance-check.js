function buildInvalidPatternIssue(rule) {
  return {
    id: rule.id,
    severity: 'high',
    message: rule.message,
    matchedText: null,
    error: 'invalid rule pattern',
  };
}

function runComplianceCheck(draft, rules) {
  const text = draft && typeof draft.bodyMarkdown === 'string' ? draft.bodyMarkdown : '';
  const issues = [];

  for (const rule of rules || []) {
    let regex;

    try {
      regex = new RegExp(rule.pattern, 'g');
    } catch (_error) {
      issues.push(buildInvalidPatternIssue(rule));
      continue;
    }

    const matches = text.match(regex);

    if (!matches) {
      continue;
    }

    issues.push({
      id: rule.id,
      severity: rule.severity,
      message: rule.message,
      matchedText: matches[0],
    });
  }

  return {
    passed: issues.every((issue) => issue.severity !== 'high'),
    issues,
  };
}

module.exports = {
  runComplianceCheck,
};
