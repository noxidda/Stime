import Dexie from 'dexie';

export const db = new Dexie('STimeDB');

db.version(1).stores({
  schedules: '++id, userId, day, startTime, endTime',
  assignments: '++id, userId, dueDate, status, priority',
  exams: '++id, userId, date, time, subject',
  pomodoro: '++id, userId, date',
  reminders: '++id, userId, scheduledTime',
  attendance: '++id, userId, date, subject, present',
  settings: 'userId',
});

// No default data - everything starts empty