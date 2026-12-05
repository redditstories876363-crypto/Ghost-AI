import type { TaskRun } from "@/app/generated/prisma/client";

import { prisma } from "@/lib/prisma";

export interface CreateTaskRunInput {
  runId: string;
  projectId: string;
  userId: string;
}

export function createTaskRun(input: CreateTaskRunInput): Promise<TaskRun> {
  return prisma.taskRun.create({ data: input });
}

/**
 * Finds a run record only when it belongs to the given user, so a token
 * request cannot reveal or act on another user's runs.
 */
export function findOwnedTaskRun(
  runId: string,
  userId: string
): Promise<TaskRun | null> {
  return prisma.taskRun.findFirst({ where: { runId, userId } });
}
