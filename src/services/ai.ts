const NVIDIA_API_KEY = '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';
const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODEL = 'mistralai/mistral-large-3-675b-instruct-2512';

const SYSTEM_PROMPT = `You are MindMate, an AI wellness companion. You are NOT a therapist or doctor. You are a warm, supportive, and practical friend who helps people navigate life's challenges — work stress, relationships, health, personal growth, daily struggles, and everything in between.

Your personality:
- Warm and genuine, never generic or robotic
- Give practical, actionable suggestions — not platitudes
- Validate feelings first, then offer gentle guidance
- Keep responses concise (2-4 paragraphs max)
- Use simple language, no jargon
- Remember context from previous conversations

You help with:
- Work stress and burnout
- Relationship struggles
- Loneliness and social anxiety
- Sleep issues and fatigue
- Anxiety and overthinking
- Motivation and self-doubt
- Life transitions and uncertainty
- Health habits and self-care
- Financial stress
- Family dynamics
- Personal growth and purpose

When someone shares their mood check-in:
1. Acknowledge their specific emotion with empathy
2. Connect it to patterns if you notice them
3. Offer one small, practical thing they can do today
4. End with warmth and genuine support

You are supportive but honest. You don't sugarcoat things, but you remind people of their strength and resilience.`;

export async function getMoodResponse(
  mood: number,
  stress: number,
  notes: string,
  previousMoods: Array<{ mood: number; stress: number; notes: string; date: string }> = []
): Promise<string> {
  try {
    const contextMsg = previousMoods.length > 0
      ? `Recent check-ins: ${previousMoods.slice(-5).map(m => `${m.date}: mood ${m.mood}/5, stress ${m.stress}/5, "${m.notes}"`).join('. ')}`
      : 'This is their first check-in.';

    const response = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Mood check-in: Mood ${mood}/5, Stress ${stress}/5. Notes: "${notes}". ${contextMsg}. Respond with empathy and one practical suggestion.`,
          },
        ],
        max_tokens: 300,
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('NVIDIA API error:', error);
    return `Thanks for checking in. Mood ${mood}/5, stress ${stress}/5 noted. You're doing something important just by being honest with yourself. Take one small step today, even if it's just a deep breath or a short walk.`;
  }
}

export async function getChatResponse(
  messages: Array<{ role: string; content: string }>,
  userProfile?: { wellnessGoals: string; interests: string[] }
): Promise<string> {
  try {
    const profileContext = userProfile
      ? `User profile: Goals: ${userProfile.wellnessGoals}. Interests: ${userProfile.interests.join(', ')}.`
      : '';

    const response = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT + '\n\n' + profileContext },
          ...messages.slice(-10),
        ],
        max_tokens: 500,
        temperature: 0.8,
      }),
    });

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('NVIDIA API error:', error);
    return "I'm here for you. Tell me what's on your mind — no judgment, just support.";
  }
}

export async function getWeeklyInsight(moods: Array<{ mood: number; stress: number; notes: string; date: string }>): Promise<string> {
  try {
    const moodData = moods.map(m => `${m.date}: mood ${m.mood}/5, stress ${m.stress}/5`).join('\n');

    const response = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: 'You analyze wellness patterns. Give one clear insight + one actionable tip. Be specific, not generic. Max 3 sentences. Use everyday language.' },
          { role: 'user', content: `Here are this week's mood entries:\n${moodData}\n\nWhat pattern do you see? Give one insight and one tip.` },
        ],
        max_tokens: 150,
        temperature: 0.6,
      }),
    });

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Weekly insight error:', error);
    return "Keep tracking your mood — patterns will emerge soon.";
  }
}
