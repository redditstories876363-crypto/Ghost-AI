import { logger, task, wait } from "@trigger.dev/sdk";

interface HelloWorldPayload {
  name?: string;
}

export const helloWorldTask = task({
  id: "hello-world",
  // Set an optional maxDuration to prevent tasks from running indefinitely
  maxDuration: 300, // Stop executing after 300 secs (5 mins) of compute
  run: async (payload: HelloWorldPayload, { ctx }) => {
    const name = payload.name ?? "world";
    logger.log(`Hello, ${name}!`, { payload, ctx });

    await wait.for({ seconds: 5 });

    return {
      message: `Hello, ${name}!`,
    };
  },
});
