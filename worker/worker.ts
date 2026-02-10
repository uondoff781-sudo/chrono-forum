import 'dotenv/config';
import { Worker } from 'bullmq';
import { connection } from '../lib/queue';
import { runInternalDiscussion } from './internalDiscussionProcessor';
import { runCrossEra } from './crossEraProcessor';
import { runAggregator } from './aggregatorProcessor';

new Worker('internal-discussion', async (job) => runInternalDiscussion(job), { connection });
new Worker('cross-era', async (job) => runCrossEra(job), { connection });
new Worker('aggregator', async (job) => runAggregator(job), { connection });
