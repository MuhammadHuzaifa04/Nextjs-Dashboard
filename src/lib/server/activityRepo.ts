import { getDatabase } from './mongodb';

export type ActivityLogType =
  | 'success'
  | 'info'
  | 'danger'
  | 'neutral'
  | 'auth';

export type ActivityLog = {
  id: string;
  action: string;
  subject: string;
  by: string;
  type: ActivityLogType;
  timestamp: number;
};

export type ActivityLogInput = Omit<ActivityLog, 'id' | 'timestamp'> & {
  timestamp?: number;
};

type ActivityLogDoc = ActivityLog;

const ACTIVITY_COLLECTION = 'activity_logs';
const MAX_LOGS = 250;

function now() {
  return Date.now();
}

function createLogId() {
  return `log_${now()}_${Math.random().toString(36).slice(2, 8)}`;
}

async function getCollection() {
  const db = await getDatabase();
  return db.collection<ActivityLogDoc>(ACTIVITY_COLLECTION);
}

export async function listActivityLogs(): Promise<ActivityLog[]> {
  const collection = await getCollection();
  return collection.find({}).sort({ timestamp: -1 }).limit(MAX_LOGS).toArray();
}

export async function addActivityLog(input: ActivityLogInput) {
  const collection = await getCollection();
  const log: ActivityLog = {
    id: createLogId(),
    action: input.action.trim(),
    subject: input.subject.trim(),
    by: input.by.trim(),
    type: input.type,
    timestamp: input.timestamp ?? now(),
  };

  await collection.insertOne(log);

  const count = await collection.countDocuments();
  if (count > MAX_LOGS) {
    const extra = count - MAX_LOGS;
    const oldLogs = await collection
      .find({})
      .sort({ timestamp: 1 })
      .limit(extra)
      .toArray();

    if (oldLogs.length > 0) {
      await collection.deleteMany({
        id: { $in: oldLogs.map(entry => entry.id) },
      });
    }
  }

  return log;
}

export async function clearActivityLogs() {
  const collection = await getCollection();
  await collection.deleteMany({});
}
