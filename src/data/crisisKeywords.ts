export const CRISIS_KEYWORDS = [
  'want to die', 'kill myself', 'end my life', 'not worth living',
  'suicidal', 'suicide', 'self harm', 'self-harm', 'cut myself',
  'hurt myself', 'no reason to live', 'better off dead', 'can\'t go on',
  'give up on life', 'hopeless', 'worthless', 'can\'t take it anymore',
  'don\'t want to be here', 'disappear forever', 'end it all',
  'nobody would care', 'nobody would miss me', 'goodbye forever',
];

export function detectCrisis(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some(keyword => lower.includes(keyword));
}
