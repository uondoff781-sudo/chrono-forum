import { Queue, QueueScheduler } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379');

export const internalDiscussionQueue = new Queue('internal-discussion', { connection });
export const crossEraQueue = new Queue('cross-era', { connection });
export const aggregatorQueue = new Queue('aggregator', { connection });

new QueueScheduler('internal-discussion', { connection });
new QueueScheduler('cross-era', { connection });
new QueueScheduler('aggregator', { connection });

export { connection };
