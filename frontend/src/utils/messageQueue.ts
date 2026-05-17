/**
 * A simple sequential message queue that ensures tasks are processed
 * one at a time in submission order. Used to prevent concurrent Lambda
 * requests when the user sends messages rapidly.
 */
export class MessageQueue {
  private queue: Array<() => Promise<void>> = [];
  private processing = false;

  /**
   * Adds a task to the queue. If no task is currently being processed,
   * begins processing immediately. Otherwise, the task waits until all
   * previously enqueued tasks have completed.
   */
  enqueue(task: () => Promise<void>): void {
    this.queue.push(task);
    if (!this.processing) {
      this.processNext();
    }
  }

  private async processNext(): Promise<void> {
    if (this.queue.length === 0) {
      this.processing = false;
      return;
    }

    this.processing = true;
    const task = this.queue.shift()!;

    try {
      await task();
    } catch {
      // Task failures don't halt the queue — move on to the next task
    }

    await this.processNext();
  }
}
