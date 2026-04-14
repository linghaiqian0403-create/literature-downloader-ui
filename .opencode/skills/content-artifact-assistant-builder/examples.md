# Examples

## Artifact Contract Example

Artifact: weekly clinic newsletter
Audience: returning patients and caregivers
Input: topic brief, clinic updates, source snippets
Output: subject line, intro, three sections, CTA, HTML export
Delivery: preview in app, then manual send through email adapter

## Task Schema Example

```json
{
  "id": "weekly-newsletter-2026-04-13",
  "artifactType": "newsletter",
  "audience": "patients-and-caregivers",
  "goal": "educate-and-retain",
  "sources": ["clinic-updates", "patient-education-snippets"],
  "deliveryTarget": "email-html"
}
```

## Preview Before Push Example

Bad: topic -> generate -> auto-send

Good: topic -> generate draft -> preview/review -> send adapter

## Adapter Boundary Example

Shared draft pipeline produces a normalized draft object. WeChat, CMS, email, and file export each convert that draft through separate adapters instead of changing the generation core.
