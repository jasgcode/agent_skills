# One order, several ways to continue

These are alternative continuations. Use the learner's response to choose one.

**Learner** — I don't see how a queue, a worker, and an acknowledgment fit together.

**Tutor** — Imagine you order a book. The queue keeps the packing job until a worker says it's finished. A worker takes the job, prints a shipping label, then sends that “finished” message, the acknowledgment. Only then can the queue forget the job. That lets another worker pick it up if the first one dies. There's a catch. The printer and the queue can disagree about whether anything happened.

### They want a better explanation

**Learner** — How could they disagree?

**Tutor** — The label comes out at 10:01. The worker crashes at 10:02, before it sends the acknowledgment. The printer has printed a label, but the queue still has an unfinished job. When the job becomes available again, a second worker can print another label for the very same order.

### They have a theory

**Learner** — Then acknowledge first. Problem solved.

**Tutor** — That does close the duplicate window. Move the crash with me. The queue forgets the job at 10:01. The worker crashes at 10:02, just before printing. What will cause this order to ship now?

**Learner** — Nothing. Can we tell whether the first label exists?

**Tutor** — That's the missing information. Suppose the printer remembers each order ID and returns the original label record on a repeat request. Now the second worker can ask again without printing twice. The guarantee depends on the printer keeping that record consistently with the print operation.

### They want to try it

**Learner** — Let me test this in my worker.

**Tutor** — Keep the same order. In the local fake printer, count labels for its ID. Simulate the crash after the print succeeds and before acknowledgment, then run the same job again. Compare the number of worker calls with the number of labels.

### They are lost

**Learner** — Wait, is the acknowledgment the label?

**Tutor** — The label goes on the box. The acknowledgment goes back to the queue. At 10:02 the box has its label, but the queue is still waiting for the message. That's why the job can come back.

### They come back after a break

**Learner** — Catch me up. I remember the box.

**Tutor** — We were tracking why one order got two labels. The first label was already on the box when the worker crashed. The queue was still waiting to hear that the job was done. We left off at what the second worker would see.

### They signal overload

**Learner** — Too much. You lost me when we went from the crash to all those fixes.

**Tutor** — Freeze the scene at the crash. **The box has a label. The queue has no reply.** That mismatch is enough to explain why the same order can come back.
