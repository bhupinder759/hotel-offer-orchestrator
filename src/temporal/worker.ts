import { NativeConnection, Worker } from '@temporalio/worker';
import { config } from '../config';
import * as activities from './activities';

async function run() {
  const connection = await NativeConnection.connect({ address: config.temporalAddress });

  const worker = await Worker.create({
    connection,
    namespace: config.temporalNamespace,
    taskQueue: config.taskQueue,
    workflowsPath: require.resolve('./workflows'),
    activities,
  });

  console.log(`worker listening on task queue "${config.taskQueue}"`);
  await worker.run();
}

run().catch((err) => {
  console.error('worker crashed', err);
  process.exit(1);
});
