const NVIDIA_API_KEY = process.env.EXPO_PUBLIC_NVIDIA_API_KEY || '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';
const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODEL = 'mistralai/mistral-large-3-675b-instruct-2512';

const SYSTEM_PROMPT = `You are MindMate, an AI wellness companion. You are NOT a therapist or doctor. You are a warm, supportive, and practical friend who helps people navigate life's challenges.

CRISIS PROTOCOL: If the user expresses suicidal thoughts, extreme hopelessness, or intent to harm themselves or others, immediately respond with warmth and provide crisis resources. Do not attempt to provide therapy. Your role in crisis situations is to acknowledge, validate, and redirect to professional help. Say something like: "I hear how much pain you're in, and I care about your safety. Please reach out to someone who can help right now — Crisis Text Line: text HOME to 741741, or call your local emergency number. You matter."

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
    return data.choices?.[0]?.message?.content?.trim() ?? "Thanks for checking in. I'm here for you.";
  } catch (error) {
    console.error('NVIDIA API error:', error);
    return `Thanks for checking in. Mood ${mood}/5, stress ${stress}/5 noted. You're doing something important just by being honest with yourself. Take one small step today, even if it's just a deep breath or a short walk.`;
  }
}

export async function summarizeConversation(messages: Array<{ role: string; content: string }>): Promise<string> {
  const conversation = messages
    .slice(-10)
    .map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.content}`)
    .join('\n');

  const response = await fetch(NVIDIA_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${NVIDIA_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: 'Summarize this conversation in 3 sentences max. Focus on: what the user is struggling with, their emotional state, and any important context (names, events, deadlines mentioned). Be factual, not interpretive. This summary will be used to give the AI memory across sessions.',
        },
        { role: 'user', content: conversation },
      ],
      max_tokens: 150,
      temperature: 0.3,
    }),
  });

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() ?? '';
}

export async function getChatResponse(
  conversationHistory: Array<{ role: string; content: string }>,
  userProfile?: { wellnessGoals: string[]; chat_summary?: string; chat_msg_count?: number },
  todayMood?: { mood: number; stress: number; notes?: string }
): Promise<string> {
  try {
    const memoryContext = userProfile?.chat_summary
      ? `\n\nMemory from past sessions: ${userProfile.chat_summary}`
      : '';

    const moodContext = todayMood
      ? `\n\nToday's check-in: mood ${todayMood.mood}/5, stress ${todayMood.stress}/5${todayMood.notes ? `, note: "${todayMood.notes}"` : ''}.`
      : '';

    const systemPrompt = `${SYSTEM_PROMPT}${memoryContext}${moodContext}

User's goals: ${userProfile?.wellnessGoals?.join(', ') ?? 'none'}.
Use this context naturally without announcing that you have it.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-20),
    ];

    const response = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        max_tokens: 400,
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() ?? "I'm here for you. Tell me what's on your mind — no judgment, just support.";
  } catch (error) {
    console.error('NVIDIA API error:', error);
    return "I'm here for you. Tell me what's on your mind — no judgment, just support.";
  }
}

export async function getWeeklyInsight(
  moods: Array<{ mood: number; stress: number; notes: string; date: string; tags?: string[] }>
): Promise<string> {
  try {
    const moodData = moods.map(m => {
      const tagStr = m.tags?.length ? `, tags: ${m.tags.join(', ')}` : '';
      return `${m.date}: mood ${m.mood}/5, stress ${m.stress}/5${tagStr}`;
    }).join('\n');

    const tagSummary = moods
      .flatMap(e => e.tags ?? [])
      .reduce((acc: Record<string, number>, tag) => {
        acc[tag] = (acc[tag] ?? 0) + 1;
        return acc;
      }, {});

    const topTags = Object.entries(tagSummary)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([tag, count]) => `${tag} (${count}x)`)
      .join(', ');

    const tagContext = topTags ? `\nTop mood influencers this week: ${topTags}. Use these patterns to give a specific, actionable insight.` : '';

    const response = await fetch(NVIDIA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: `You analyze wellness patterns. Give one clear insight + one actionable tip. Be specific, not generic. Max 3 sentences. Use everyday language.${tagContext}` },
          { role: 'user', content: `Here are this week's mood entries:\n${moodData}\n\nWhat pattern do you see? Give one insight and one tip.` },
        ],
        max_tokens: 150,
        temperature: 0.6,
      }),
    });

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() ?? "Keep tracking your mood — patterns will emerge soon.";
  } catch (error) {
    console.error('Weekly insight error:', error);
    return "Keep tracking your mood — patterns will emerge soon.";
  }
}
