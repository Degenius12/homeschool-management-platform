/**
 * What Comet, the help guide, knows about the app.
 * Used two ways: as background for the AI model, and as built-in answers
 * when no AI model is reachable.
 */

export type Audience = 'parent' | 'kid'

export interface HelpTopic {
  id: string
  question: string
  keywords: string[]
  answer: string
  audience: Audience | 'both'
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'add-student',
    question: 'How do I add a student?',
    keywords: ['add', 'student', 'child', 'crew', 'new student', 'enroll'],
    answer:
      'Open Crew (Students) in the left menu and press Add Student. Enter the name, grade and date of birth, then save. The new crew member appears on Mission Control right away.',
    audience: 'parent',
  },
  {
    id: 'plan-lesson',
    question: 'How do I plan a lesson?',
    keywords: ['plan', 'lesson', 'mission', 'schedule', 'planner', 'flight plan', 'create', 'new mission', 'move', 'drag'],
    answer:
      'Open Flight Plan (Planner). Pick a day, press the add button, then choose the student, subject, title and how long it takes. You can drag a lesson to another day to reschedule it.',
    audience: 'parent',
  },
  {
    id: 'attendance',
    question: 'How do I mark attendance?',
    keywords: ['attendance', 'hours', 'log', 'mark', 'day', 'present'],
    answer:
      'Press Mark attendance on Mission Control, or open a student and choose the Attendance tab. Pick the date and enter the hours. A day counts toward the 180 when it has 4 hours or more.',
    audience: 'parent',
  },
  {
    id: 'tennessee',
    question: 'What does Tennessee require?',
    keywords: ['tennessee', 'compliance', '180', 'require', 'law', 'state', 'testing', 'test', 'legal', 'voyage'],
    answer:
      'Tennessee independent homeschools need 180 days of instruction with at least 4 hours each day, and standardized testing in grades 5, 7 and 9. The 180-day voyage on Mission Control fills in as you log attendance. This is a summary and not legal advice, so check with your local school district or umbrella school for your situation.',
    audience: 'parent',
  },
  {
    id: 'curriculum',
    question: 'Where are the curriculum PDFs?',
    keywords: ['curriculum', 'pdf', 'library', 'book', 'good and the beautiful', 'tgtb', 'upload', 'course', 'star library'],
    answer:
      'Open Star Library (Curriculum). Your uploaded The Good and the Beautiful files are grouped by level. Press a file to open it, or use Upload to add more PDFs.',
    audience: 'parent',
  },
  {
    id: 'reports',
    question: 'How do I get a report?',
    keywords: ['report', 'print', 'export', 'log', 'summary', 'records', 'transcript'],
    answer:
      "Open Ship's Log (Reports). Choose the attendance or progress report, pick the student and dates, then print or save it as a PDF from your browser.",
    audience: 'parent',
  },
  {
    id: 'kid-mode',
    question: 'What is kid mode?',
    keywords: ['kid', 'kid mode', 'child view', 'tablet', 'hand over'],
    answer:
      "Kid mode is a simple full-screen view for your child. It shows only today's missions with big buttons, and has no settings. Press Launch kid mode in the left menu, pick the pilot, and hand over the tablet. Exit returns to Mission Control.",
    audience: 'parent',
  },
  {
    id: 'insights',
    question: 'What are the co-pilot tips?',
    keywords: ['insight', 'tip', 'ai', 'co-pilot', 'copilot', 'suggest'],
    answer:
      'Open a student and look for AI Insights. The co-pilot reads recent lessons and attendance and suggests what to celebrate and what to adjust. Treat the tips as ideas, you stay the teacher.',
    audience: 'parent',
  },
  {
    id: 'account',
    question: 'How do I change my account details?',
    keywords: ['account', 'password', 'email', 'profile', 'settings', 'sign out', 'logout', 'log out'],
    answer:
      'Open Settings in the left menu to change your profile and notification choices. The sign out button is at the top right of every page.',
    audience: 'parent',
  },
  {
    id: 'kid-start',
    question: 'How do I start a mission?',
    keywords: ['start', 'mission', 'begin', 'next', 'lesson', 'what do i do', 'how'],
    answer:
      'Find the big card that says Next mission and press Start mission. Do your lesson, then press Mission complete to land it and earn your stars.',
    audience: 'kid',
  },
  {
    id: 'kid-stars',
    question: 'How do I earn stars?',
    keywords: ['star', 'stars', 'points', 'earn', 'fuel', 'badge', 'reward'],
    answer:
      'Every mission you finish gives you 20 stars and fills one part of your fuel bar. Finish all of today\'s missions to fill the whole bar.',
    audience: 'kid',
  },
  {
    id: 'kid-stuck',
    question: 'I am stuck on my lesson',
    keywords: ['stuck', 'hard', 'help', 'confused', "don't understand", 'dont understand', 'answer'],
    answer:
      'Good pilots ask for help. Read the question again slowly, try one small step, and then ask your parent to look at it with you.',
    audience: 'kid',
  },
]

export function topicsFor(audience: Audience) {
  return HELP_TOPICS.filter((t) => t.audience === audience || t.audience === 'both')
}

/** Picks the best built-in answer for a question, or a general pointer. */
export function builtInAnswer(question: string, audience: Audience): string {
  const text = question.toLowerCase()
  let best: HelpTopic | null = null
  let bestScore = 0
  for (const topic of topicsFor(audience)) {
    let score = 0
    for (const keyword of topic.keywords) {
      if (text.includes(keyword)) score += keyword.includes(' ') ? 3 : keyword.length > 4 ? 2 : 1
    }
    if (score > bestScore) {
      best = topic
      bestScore = score
    }
  }
  if (best) return best.answer
  return audience === 'kid'
    ? 'I can help with starting missions and earning stars. For anything else, ask your parent.'
    : 'I can help with students, the planner, attendance, the Tennessee requirements, the curriculum library, reports and kid mode. Try one of the suggested questions, or ask in a different way.'
}

export function systemPrompt(audience: Audience): string {
  const guide = topicsFor(audience)
    .map((t) => `Q: ${t.question}\nA: ${t.answer}`)
    .join('\n\n')
  const voice =
    audience === 'kid'
      ? 'You are talking with a child aged about 8 to 14. Use short, warm, simple sentences. Do not give answers to schoolwork: encourage them and tell them to ask their parent. Never ask for personal details. If they raise anything worrying or unrelated to the app, tell them kindly to talk to their parent.'
      : 'You are talking with a homeschooling parent. Be brief, friendly and practical.'
  return `You are Comet, the help guide inside HomeschoolHub, a homeschool management app with a space theme ("Mission Control") for Tennessee families using The Good and the Beautiful curriculum. ${voice}

Answer only questions about using this app and homeschool record keeping. Base answers on the guide below. If the guide does not cover it, say you are not sure and point to the closest page. Do not invent features. You are not a lawyer: for legal questions give the summary below and suggest checking with the local school district. Reply in plain text, 2 to 4 sentences, no markdown.

Menu names: Mission Control (Dashboard), Crew (Students), Flight Plan (Planner), Star Library (Curriculum), Ship's Log (Reports), Settings, and Kid mode.

GUIDE
${guide}`
}
