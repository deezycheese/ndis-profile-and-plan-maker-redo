import { ParticipantProfile, Goal, ShiftNote, IncidentReport } from '../types';
import { saveProfile } from './storageService';

export const createDemoData = async (): Promise<boolean> => {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const demoProfile: ParticipantProfile = {
    id: 'demo_user_1',
    name: 'Sarah Jenkins',
    age: 24,
    hobbies: ['Painting', 'Swimming', 'Gardening'],
    boundaries: ['No loud noises', 'Personal space needed when anxious'],
    goals: [
      {
        id: 'g1',
        description: 'Cook a simple meal independently',
        category: 'Independence',
        status: 'in-progress',
        startDate: new Date(now - 30 * day).toISOString().split('T')[0],
        progress: 65,
        notes: 'Can chop vegetables safely now.'
      },
      {
        id: 'g2',
        description: 'Attend community art class weekly',
        category: 'Social',
        status: 'achieved',
        startDate: new Date(now - 60 * day).toISOString().split('T')[0],
        progress: 100,
        notes: 'Attended 8 weeks in a row!'
      },
      {
        id: 'g3',
        description: 'Manage public transport card',
        category: 'Independence',
        status: 'needs-support',
        startDate: new Date(now - 10 * day).toISOString().split('T')[0],
        progress: 20
      }
    ],
    shiftNotes: [
      {
        id: 'sn1',
        date: new Date(now - 1 * day).toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '15:00',
        moodStart: 'happy',
        moodEnd: 'neutral',
        activitiesCompleted: ['Art Class', 'Grocery Shopping', 'Lunch at Cafe'],
        goalsWorkedOn: ['g1', 'g2'],
        notes: 'Sarah had a great time at art class. She was a bit tired after shopping.',
        expenses: [{ id: 'e1', description: 'Art Supplies', amount: 25.50 }],
        kilometers: 12,
        createdAt: now - 1 * day
      },
      {
        id: 'sn2',
        date: new Date(now - 3 * day).toISOString().split('T')[0],
        startTime: '10:00',
        endTime: '14:00',
        moodStart: 'anxious',
        moodEnd: 'happy',
        activitiesCompleted: ['Swimming', 'Park Walk'],
        goalsWorkedOn: [],
        notes: 'Started off anxious but swimming really helped regulate her mood.',
        expenses: [],
        kilometers: 8,
        createdAt: now - 3 * day
      }
    ],
    incidents: [
      {
        id: 'inc1',
        date: new Date(now - 15 * day).toISOString().split('T')[0],
        time: '11:30',
        location: 'Community Centre',
        description: 'Slipped on wet floor near entrance. No injury, just shaken.',
        immediateAction: 'First aid check performed. Reported to centre management.',
        severity: 'Low',
        reportedBy: 'Support Worker',
        createdAt: now - 15 * day
      }
    ],
    createdAt: now - 90 * day,
    updatedAt: now
  };

  try {
    await saveProfile(demoProfile);
    return true;
  } catch (e) {
    return false;
  }
};
