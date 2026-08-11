import type { Prisma } from "@prisma/client";

/**
 * 담당자가 없으면 actor를 담당자로 지정하고 ASSIGNED 타임라인 이벤트를 남긴다.
 * 개발자가 상태 변경·응답 등 처리를 하기 직전에 호출해, 처리한 사람이 담당자로 기록되게 한다.
 * 이미 담당자가 있으면 아무것도 하지 않으며, 메일은 보내지 않는다.
 * 이벤트 시각을 살짝 앞당겨(-1s) 뒤따르는 처리(상태변경/댓글)보다 앞에 보이게 한다.
 */
export async function ensureAssignee(
  tx: Prisma.TransactionClient,
  feedbackId: number,
  currentAssignee: string | null,
  actorName: string,
): Promise<void> {
  if (currentAssignee) return;
  const name = actorName.trim();
  if (!name) return;
  await tx.feedback.update({ where: { id: feedbackId }, data: { assignee: name } });
  await tx.timelineEvent.create({
    data: {
      feedbackId,
      type: "ASSIGNED",
      actorName: name,
      toValue: name,
      createdAt: new Date(Date.now() - 1000),
    },
  });
}
