// ============================================================
// No Filter Debate content pack (EN) - 20 topics, 60 prompts, 16 twists, 25 words
// ============================================================

import { DEBATE_PROMPTS_EN_A } from './content-en-a'
import { DEBATE_PROMPTS_EN_B } from './content-en-b'
import type { DebateContentPack, DebateTopic } from './types'

export const DEBATE_TOPICS_EN: readonly DebateTopic[] = [
  { id: 'en-food', name: 'Food & Sacred Cows', enName: 'Food & Sacred Cows' },
  { id: 'en-coffee', name: 'Coffee & Drinks', enName: 'Coffee & Drinks' },
  { id: 'en-travel', name: 'Airports & Travel', enName: 'Airports & Travel' },
  {
    id: 'en-weddings',
    name: 'Weddings & Parties',
    enName: 'Weddings & Parties',
  },
  { id: 'en-family', name: 'Family Gatherings', enName: 'Family Gatherings' },
  {
    id: 'en-neighbors',
    name: 'Neighbors & Roommates',
    enName: 'Neighbors & Roommates',
  },
  { id: 'en-traffic', name: 'Traffic & Driving', enName: 'Traffic & Driving' },
  { id: 'en-office', name: 'Work & Office', enName: 'Work & Office' },
  {
    id: 'en-redtape',
    name: 'Adulting & Red Tape',
    enName: 'Adulting & Red Tape',
  },
  {
    id: 'en-money',
    name: 'Money & Splitting Bills',
    enName: 'Money & Splitting Bills',
  },
  {
    id: 'en-dating',
    name: 'Dating & Relationships',
    enName: 'Dating & Relationships',
  },
  {
    id: 'en-friends',
    name: 'Friends & Group Chats',
    enName: 'Friends & Group Chats',
  },
  {
    id: 'en-phones',
    name: 'Phones & Social Media',
    enName: 'Phones & Social Media',
  },
  { id: 'en-ai', name: 'AI & Tech', enName: 'AI & Tech' },
  { id: 'en-sports', name: 'Sports & Fitness', enName: 'Sports & Fitness' },
  { id: 'en-music', name: 'Music & Concerts', enName: 'Music & Concerts' },
  { id: 'en-movies', name: 'Movies & TV', enName: 'Movies & TV' },
  { id: 'en-shopping', name: 'Shopping & Deals', enName: 'Shopping & Deals' },
  { id: 'en-holidays', name: 'Holidays & Gifts', enName: 'Holidays & Gifts' },
  { id: 'en-3am', name: '3 AM Philosophy', enName: '3 AM Philosophy' },
]

export const DEBATE_CONTENT_EN: DebateContentPack = {
  locale: 'en',
  topics: DEBATE_TOPICS_EN,
  prompts: [...DEBATE_PROMPTS_EN_A, ...DEBATE_PROMPTS_EN_B],
  twists: [
    {
      id: 'en-twist-whisper',
      title: 'Top Secret Whisper',
      rule: 'Speak like you are leaking state secrets in a library: hushed, tense, and overly dramatic.',
    },
    {
      id: 'en-twist-courtroom',
      title: 'Supreme Court',
      rule: 'Address the room strictly as "Your Honor" and treat your opponent like the prime suspect.',
    },
    {
      id: 'en-twist-compliment',
      title: 'Backhanded Praise',
      rule: 'Start every single point with a glowing compliment to your opponent, then immediately crush it.',
    },
    {
      id: 'en-twist-infomercial',
      title: '2 AM Infomercial',
      rule: 'Pitch your side like an aggressive late-night TV host ("Wait, there is more!").',
    },
    {
      id: 'en-twist-martians',
      title: 'Explain to Aliens',
      rule: 'Deliver your speech as if the audience just landed from Mars and has never met humans.',
    },
    {
      id: 'en-twist-third-person',
      title: 'Third-Person Ego',
      rule: 'Talk about yourself exclusively in the third person, like an unstoppable sports legend.',
    },
    {
      id: 'en-twist-grandma',
      title: 'In Front of Grandma',
      rule: 'Your easily offended grandma is sitting right here: stay overly polite while destroying your rival.',
    },
    {
      id: 'en-twist-breaking-news',
      title: 'Breaking News Desk',
      rule: 'Deliver your argument like a breathless TV anchor reporting a live crisis from the field.',
    },
    {
      id: 'en-twist-halftime',
      title: 'Halftime Locker Room',
      rule: 'You are down 2-0 at halftime: give a roaring comeback speech to fire up the squad.',
    },
    {
      id: 'en-twist-confession',
      title: 'Fake True Story',
      rule: 'Weave in a totally made-up "true story" about how this exact issue changed your life forever.',
    },
    {
      id: 'en-twist-no-word',
      title: 'Forbidden Word: NO',
      rule: 'You cannot say "no" or "not" for your whole speech. Slip up once and the room boos you.',
    },
    {
      id: 'en-twist-toddler',
      title: 'Explain Like I Am Five',
      rule: 'Talk to your opponent slowly and patiently, like you are explaining gravity to a kindergartener.',
    },
    {
      id: 'en-twist-campaign',
      title: 'Election Rally',
      rule: 'Promise the audience wildly unrealistic rewards if they vote for your side this round.',
    },
    {
      id: 'en-twist-campfire',
      title: 'Campfire Horror',
      rule: 'Describe what happens to civilization if your opponent wins, told like a spooky ghost story.',
    },
    {
      id: 'en-twist-oscar',
      title: 'Oscar Acceptance',
      rule: 'End your speech by tearing up and thanking your mom, your agent, and everyone who believed in you.',
    },
    {
      id: 'en-twist-swap',
      title: 'Side Swap',
      rule: 'Plot twist: for this final round, both debaters must passionately argue the opposite side.',
    },
  ],
  forcedWords: [
    'flamingo',
    'taxidermy',
    'tupperware',
    'croissant',
    'spreadsheet',
    'kazoo',
    'lasagna',
    'bidet',
    'unicycle',
    'mullet',
    'hamster',
    'velcro',
    'banjo',
    'sourdough',
    'trampoline',
    'raccoon',
    'crocs',
    'mayonnaise',
    'chinchilla',
    'origami',
    'karaoke',
    'pickleball',
    'fanny pack',
    'wifi router',
    'parking ticket',
  ],
}
