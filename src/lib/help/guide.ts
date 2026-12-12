/**
 * What Sunny, the help guide, knows about the app.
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
    keywords: ['add', 'student', 'child', 'new student', 'enroll'],
    answer:
      'Open Students in the left menu and press Add Student. Enter the name, grade and birthday, then save. Your child then appears on the Today page with their own card.',
    audience: 'parent',
  },
  {
    id: 'plan-lesson',
    question: 'How do I plan a lesson?',
    keywords: ['plan', 'lesson', 'schedule', 'planner', 'create', 'move', 'drag'],
    answer:
      'Open the Planner. Press Add under a day, or Add Lesson at the top, then choose the student, subject, title and how long it takes. Drag a lesson to another day to reschedule it, and use Copy last week to repeat a week.',
    audience: 'parent',
  },
  {
    id: 'attendance',
    question: 'How do I mark attendance?',
    keywords: ['attendance', 'hours', 'log', 'mark', 'day', 'present'],
    answer:
      'On the Today page, checking off a lesson logs that time as attendance for the day. Press Log a full day on a child\'s card to record 4 hours. A day counts toward the 180 when it has 4 hours or more.',
    audience: 'parent',
  },
  {
    id: 'tennessee',
    question: 'What does Tennessee require?',
    keywords: ['tennessee', 'compliance', '180', 'require', 'law', 'state', 'testing', 'test', 'legal', 'voyage'],
    answer:
      'Tennessee independent homeschools need 180 days of instruction with at least 4 hours each day, and standardized testing in grades 5, 7 and 9. The compliance meter on the Today page fills in as you log attendance, and tells you if you are on track for your school year dates. This is a summary and not legal advice, so check with your local school district or umbrella school for your situation.',
    audience: 'parent',
  },
  {
    id: 'curriculum',
    question: 'Where are the curriculum PDFs?',
    keywords: ['curriculum', 'pdf', 'library', 'book', 'good and the beautiful', 'tgtb', 'upload', 'course', 'star library'],
    answer:
      'Open Curriculum. Your uploaded The Good and the Beautiful files are grouped by level. Press a file to open it, or use Upload to add more PDFs.',
    audience: 'parent',
  },
  {
    id: 'reports',
    question: 'How do I get a report?',
    keywords: ['report', 'print', 'export', 'log', 'summary', 'records', 'transcript'],
    answer:
      "Open Reports. The compliance report shows each child's days and hours for the school year. Press Print report to print it or save it as a PDF.",
    audience: 'parent',
  },
  {
    id: 'school-year',
    question: 'How do I set my school year?',
    keywords: ['school year', 'start', 'end', 'dates', 'target', 'year'],
    answer:
      'Open Settings and find School year. Set the first and last day and your day target, which is 180 in Tennessee. The Today page uses these dates to tell you if you are on track.',
    audience: 'parent',
  },
  {
    id: 'insights',
    question: 'What are AI Insights?',
    keywords: ['insight', 'tip', 'ai', 'suggest'],
    answer:
      'Open a student and look for AI Insights. The assistant reads recent lessons and attendance and suggests what to celebrate and what to adjust. Treat the tips as ideas, you stay the teacher.',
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
    question: 'How do I start a lesson?',
    keywords: ['start', 'begin', 'next', 'lesson', 'what do i do', 'how'],
    answer:
      'Look at your list for today and pick a lesson. When you finish it, press Done to earn your points.',
    audience: 'kid',
  },
  {
    id: 'kid-stars',
    question: 'How do I earn stars?',
    keywords: ['star', 'stars', 'points', 'earn', 'fuel', 'badge', 'reward'],
    answer:
      'Every lesson you finish gives you 10 points. Keep learning every day to grow your streak.',
    audience: 'kid',
  },
  {
    id: 'kid-stuck',
    question: 'I am stuck on my lesson',
    keywords: ['stuck', 'hard', 'help', 'confused', "don't understand", 'dont understand', 'answer'],
    answer:
      'Asking for help is smart. Read the question again slowly, try one small step, and then ask your parent to look at it with you.',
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
    ? 'I can help with your lessons list and your points. For anything else, ask your parent.'
    : 'I can help with students, the planner, attendance, the Tennessee requirements, the curriculum library and reports. Try one of the suggested questions, or ask in a different way.'
}

export function systemPrompt(audience: Audience): string {
  const guide = topicsFor(audience)
    .map((t) => `Q: ${t.question}\nA: ${t.answer}`)
    .join('\n\n')
  const voice =
    audience === 'kid'
      ? 'You are talking with a child aged about 8 to 14. Use short, warm, simple sentences. Do not give answers to schoolwork: encourage them and tell them to ask their parent. Never ask for personal details. If they raise anything worrying or unrelated to the app, tell them kindly to talk to their parent.'
      : 'You are talking with a homeschooling parent. Be brief, friendly and practical.'
  return `You are Sunny, the help guide inside HomeschoolHub, a homeschool management app for Tennessee families using The Good and the Beautiful curriculum. ${voice}

Answer only questions about using this app and homeschool record keeping. Base answers on the guide below. If the guide does not cover it, say you are not sure and point to the closest page. Do not invent features. You are not a lawyer: for legal questions give the summary below and suggest checking with the local school district. Reply in plain text, 2 to 4 sentences, no markdown.

Menu: Today, Students, Planner, Curriculum, Reports, Settings.

GUIDE
${guide}`
}
