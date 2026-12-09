// Run-of-show and checklist templates per event type. The rules agents build their plans from these;
// the AI agents see them as the shape of a good plan. Offsets are minutes after the start time.
import type { ChecklistTopic, EventType } from './event-profiles';

export type ScheduleKind = 'setup' | 'program' | 'meal' | 'break' | 'wrapup';

export interface ScheduleStep {
  readonly offset: number;
  readonly minutes: number;
  readonly kind: ScheduleKind;
  readonly title: string;
}

export interface ChecklistStep {
  readonly title: string;
  readonly topic: ChecklistTopic;
  readonly daysBefore: number;
  readonly owner: string;
}

export const SCHEDULE_TEMPLATES: Readonly<Record<EventType, readonly ScheduleStep[]>> = {
  college_fest: [
    {
      offset: 0,
      minutes: 60,
      kind: 'setup',
      title: 'Venue setup, sound check and volunteer briefing',
    },
    { offset: 60, minutes: 30, kind: 'program', title: 'Registration and gates open' },
    { offset: 90, minutes: 45, kind: 'program', title: 'Inauguration and welcome address' },
    { offset: 135, minutes: 120, kind: 'program', title: 'Main stage: cultural performances' },
    { offset: 255, minutes: 60, kind: 'meal', title: 'Lunch break' },
    { offset: 315, minutes: 90, kind: 'program', title: 'Competitions and finals' },
    { offset: 405, minutes: 45, kind: 'program', title: 'Prize distribution and vote of thanks' },
    { offset: 450, minutes: 30, kind: 'wrapup', title: 'Teardown, cleanup and volunteer debrief' },
  ],
  workshop: [
    { offset: 0, minutes: 30, kind: 'setup', title: 'Room setup and equipment test' },
    { offset: 30, minutes: 20, kind: 'program', title: 'Registration and seating' },
    { offset: 50, minutes: 20, kind: 'program', title: 'Opening and learning goals' },
    { offset: 70, minutes: 75, kind: 'program', title: 'Session 1: concepts and live demo' },
    { offset: 145, minutes: 20, kind: 'break', title: 'Tea break' },
    { offset: 165, minutes: 75, kind: 'program', title: 'Session 2: hands-on exercise' },
    { offset: 240, minutes: 30, kind: 'program', title: 'Questions and feedback forms' },
    { offset: 270, minutes: 30, kind: 'wrapup', title: 'Pack up equipment and clean the room' },
  ],
  birthday: [
    { offset: 0, minutes: 45, kind: 'setup', title: 'Decorate and arrange seating' },
    { offset: 45, minutes: 30, kind: 'program', title: 'Guests arrive, welcome drinks' },
    { offset: 75, minutes: 60, kind: 'program', title: 'Games and entertainment' },
    { offset: 135, minutes: 45, kind: 'meal', title: 'Dinner or snacks' },
    { offset: 180, minutes: 20, kind: 'program', title: 'Cake cutting and toasts' },
    { offset: 200, minutes: 20, kind: 'program', title: 'Music and dancing' },
    { offset: 220, minutes: 20, kind: 'wrapup', title: 'Return gifts and cleanup' },
  ],
  corporate: [
    { offset: 0, minutes: 45, kind: 'setup', title: 'Stage, AV and registration desk setup' },
    { offset: 45, minutes: 30, kind: 'program', title: 'Registration and badges' },
    { offset: 75, minutes: 20, kind: 'program', title: 'Welcome and agenda' },
    { offset: 95, minutes: 45, kind: 'program', title: 'Keynote' },
    { offset: 140, minutes: 70, kind: 'program', title: 'Panel and talks' },
    { offset: 210, minutes: 60, kind: 'meal', title: 'Lunch and networking' },
    { offset: 270, minutes: 60, kind: 'program', title: 'Breakout sessions' },
    { offset: 330, minutes: 15, kind: 'program', title: 'Closing remarks and next steps' },
    { offset: 345, minutes: 15, kind: 'wrapup', title: 'Teardown and venue handover' },
  ],
  social: [
    { offset: 0, minutes: 30, kind: 'setup', title: 'Arrange seating and decor' },
    { offset: 30, minutes: 30, kind: 'program', title: 'Guests arrive and settle in' },
    { offset: 60, minutes: 60, kind: 'program', title: 'Mixer and activities' },
    { offset: 120, minutes: 60, kind: 'meal', title: 'Dinner' },
    { offset: 180, minutes: 30, kind: 'program', title: 'Toasts and highlights' },
    { offset: 210, minutes: 30, kind: 'wrapup', title: 'Cleanup and goodbyes' },
  ],
};

/** Items every event needs, whatever its type. {guests} is replaced with the headcount. */
export const COMMON_CHECKLIST: readonly ChecklistStep[] = [
  { title: 'Confirm and book the venue', topic: 'venue', daysBefore: 30, owner: 'Organiser' },
  {
    title: 'Send invitations and collect RSVPs',
    topic: 'invitations',
    daysBefore: 21,
    owner: 'Organiser',
  },
  {
    title: 'Finalise the catering order for {guests} guests',
    topic: 'food',
    daysBefore: 7,
    owner: 'Hospitality lead',
  },
  {
    title: 'Prepare a first-aid kit and name an emergency contact',
    topic: 'safety',
    daysBefore: 3,
    owner: 'Safety lead',
  },
  {
    title: 'Arrange cleanup and waste disposal',
    topic: 'cleanup',
    daysBefore: 1,
    owner: 'Logistics lead',
  },
];

export const CHECKLIST_EXTRAS: Readonly<Record<EventType, readonly ChecklistStep[]>> = {
  college_fest: [
    {
      title: 'Get written permission from the college and local authority',
      topic: 'permissions',
      daysBefore: 28,
      owner: 'Organiser',
    },
    {
      title: 'Recruit and brief volunteers by team',
      topic: 'volunteers',
      daysBefore: 14,
      owner: 'Volunteer lead',
    },
    {
      title: 'Launch posters and social media posts',
      topic: 'publicity',
      daysBefore: 21,
      owner: 'Publicity lead',
    },
    {
      title: 'Book sound, lighting and stage',
      topic: 'equipment',
      daysBefore: 21,
      owner: 'Logistics lead',
    },
    {
      title: 'Fix the programme and performer slots',
      topic: 'program',
      daysBefore: 14,
      owner: 'Programme lead',
    },
  ],
  workshop: [
    {
      title: 'Confirm the trainer and share the agenda',
      topic: 'program',
      daysBefore: 21,
      owner: 'Organiser',
    },
    {
      title: 'Test projector, wifi and demo setup',
      topic: 'equipment',
      daysBefore: 2,
      owner: 'Logistics lead',
    },
    {
      title: 'Prepare handouts and attendance sheet',
      topic: 'equipment',
      daysBefore: 5,
      owner: 'Volunteer lead',
    },
    {
      title: 'Open registration and publicise the workshop',
      topic: 'publicity',
      daysBefore: 21,
      owner: 'Publicity lead',
    },
  ],
  birthday: [
    {
      title: 'Fix the guest list and the theme',
      topic: 'invitations',
      daysBefore: 21,
      owner: 'Organiser',
    },
    {
      title: 'Order the cake and decorations',
      topic: 'food',
      daysBefore: 7,
      owner: 'Hospitality lead',
    },
    {
      title: 'Plan games and the music playlist',
      topic: 'program',
      daysBefore: 5,
      owner: 'Programme lead',
    },
    { title: 'Pack return gifts', topic: 'program', daysBefore: 3, owner: 'Hospitality lead' },
  ],
  corporate: [
    {
      title: 'Confirm speakers and the agenda',
      topic: 'program',
      daysBefore: 21,
      owner: 'Programme lead',
    },
    {
      title: 'Set up AV, badges and the registration desk',
      topic: 'equipment',
      daysBefore: 3,
      owner: 'Logistics lead',
    },
    {
      title: 'Share travel and parking details with attendees',
      topic: 'venue',
      daysBefore: 14,
      owner: 'Organiser',
    },
    {
      title: 'Announce the event internally',
      topic: 'publicity',
      daysBefore: 14,
      owner: 'Publicity lead',
    },
  ],
  social: [
    { title: 'Plan the menu and drinks', topic: 'food', daysBefore: 10, owner: 'Hospitality lead' },
    {
      title: 'Plan activities and music',
      topic: 'program',
      daysBefore: 5,
      owner: 'Programme lead',
    },
    { title: 'Arrange seating and decor', topic: 'venue', daysBefore: 3, owner: 'Organiser' },
  ],
};

export interface RiskStep {
  readonly title: string;
  readonly mitigation: string;
}

/** The risks each kind of event most often runs into, with the standard way to blunt each one. */
export const RISK_CATALOG: Readonly<Record<EventType, readonly RiskStep[]>> = {
  college_fest: [
    {
      title: 'Crowd surge at the main stage',
      mitigation: 'Use barricades, two marked exits and a volunteer at every gate.',
    },
    {
      title: 'Rain or heat on an open-air venue',
      mitigation: 'Book a covered fallback hall and keep water points stocked.',
    },
    {
      title: 'Sound or power failure',
      mitigation: 'Hire a backup generator and test the full sound chain the evening before.',
    },
  ],
  workshop: [
    {
      title: 'Trainer cancels at short notice',
      mitigation: 'Name a backup trainer and share the slides a week ahead.',
    },
    {
      title: 'Projector, laptop or wifi fails',
      mitigation: 'Carry a spare adapter and cable and keep an offline copy of every demo.',
    },
    {
      title: 'Low turnout',
      mitigation: 'Confirm attendance two days before and keep a waiting list.',
    },
  ],
  birthday: [
    {
      title: 'Guests arrive late or in larger numbers',
      mitigation: 'Order food for 10% more than the RSVPs and start the games on time anyway.',
    },
    {
      title: 'Food allergies',
      mitigation: 'Ask about allergies on the invitation and label every dish.',
    },
    {
      title: 'Cake or decor delivery is late',
      mitigation: 'Confirm the delivery slot a day before and collect the cake yourself.',
    },
  ],
  corporate: [
    {
      title: 'A keynote speaker drops out',
      mitigation: 'Hold a backup session and tell attendees which slot may change.',
    },
    {
      title: 'Registration queue at the start',
      mitigation: 'Pre-print badges and open two desks split by surname.',
    },
    {
      title: "AV does not work with the speaker's laptop",
      mitigation: 'Run a tech check with every presenter before doors open.',
    },
  ],
  social: [
    {
      title: 'Noise complaints',
      mitigation: 'Tell the neighbours in advance and move music indoors after 10 pm.',
    },
    {
      title: 'Food runs out',
      mitigation: 'Plan portions for 10% over the headcount and keep a snack reserve.',
    },
    {
      title: 'Guests struggle to find the place',
      mitigation: 'Share a map pin and a contact number with every guest.',
    },
  ],
};
