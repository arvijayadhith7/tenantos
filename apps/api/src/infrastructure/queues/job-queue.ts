import { logger } from '@/infrastructure/logging/logger.js';

export interface JobHandler<TPayload> {
  name: string;
  handle(payload: TPayload): Promise<void>;
}

export class InProcessJobQueue {
  async enqueue<TPayload>(handler: JobHandler<TPayload>, payload: TPayload): Promise<void> {
    logger.info('Enqueued background job', { job: handler.name });
    queueMicrotask(() => {
      handler.handle(payload).catch((err) => {
        logger.error('Background job failed', {
          job: handler.name,
          error: err instanceof Error ? err.message : String(err),
        });
      });
    });
  }
}

export const jobQueue = new InProcessJobQueue();
