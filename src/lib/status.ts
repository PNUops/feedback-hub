import type { Status, Priority } from "@prisma/client";

export const STATUS_LABEL: Record<Status, string> = {
  RECEIVED: "접수",
  REVIEWING: "검토 중",
  PLANNED: "개발 예정",
  IN_PROGRESS: "개발 중",
  DONE: "개발 완료",
  DEPLOYED: "배포 완료",
  PROC_PLANNED: "진행 예정",
  PROC_ONGOING: "진행 중",
  PROC_DONE: "진행 완료",
  REJECTED: "종료",
  WITHDRAWN: "철회",
};

export const STATUS_STYLE: Record<Status, string> = {
  RECEIVED: "bg-slate-100 text-slate-700 border-slate-200",
  REVIEWING: "bg-amber-100 text-amber-800 border-amber-200",
  PLANNED: "bg-violet-100 text-violet-800 border-violet-200",
  IN_PROGRESS: "bg-blue-100 text-blue-800 border-blue-200",
  DONE: "bg-teal-100 text-teal-800 border-teal-200",
  DEPLOYED: "bg-green-100 text-green-800 border-green-200",
  PROC_PLANNED: "bg-sky-100 text-sky-800 border-sky-200",
  PROC_ONGOING: "bg-cyan-100 text-cyan-800 border-cyan-200",
  PROC_DONE: "bg-emerald-100 text-emerald-800 border-emerald-200",
  REJECTED: "bg-stone-100 text-stone-700 border-stone-200",
  WITHDRAWN: "bg-slate-100 text-slate-500 border-slate-200",
};

// 개발자가 지정하는 상태(철회는 작성자만).
// 단계별로 개발·진행을 교차 배치하고, 왼쪽일수록 초기 단계(열림이 모두 닫힘보다 앞).
export const STATUS_ORDER: Status[] = [
  "RECEIVED",
  "REVIEWING",
  "PLANNED",
  "PROC_PLANNED",
  "IN_PROGRESS",
  "PROC_ONGOING",
  "DONE",
  "PROC_DONE",
  "DEPLOYED",
  "REJECTED",
];

// 요약 타일용(철회 포함).
export const ALL_STATUS_ORDER: Status[] = [...STATUS_ORDER, "WITHDRAWN"];

// 대시보드 타일용 그룹. 상태 값은 그대로 두되, 집계 화면에서만 개발·진행을
// 단계로 묶어 보여준다. 왼쪽일수록 초기 단계(열림이 전부 닫힘보다 앞).
export type StatusGroup = { label: string; statuses: Status[] };
export const STATUS_GROUPS: StatusGroup[] = [
  { label: "접수", statuses: ["RECEIVED"] },
  { label: "검토", statuses: ["REVIEWING"] },
  { label: "예정", statuses: ["PLANNED", "PROC_PLANNED"] },
  { label: "진행", statuses: ["IN_PROGRESS", "PROC_ONGOING"] },
  { label: "완료", statuses: ["DONE", "DEPLOYED", "PROC_DONE"] },
  { label: "종료", statuses: ["REJECTED"] },
  { label: "철회", statuses: ["WITHDRAWN"] },
];

const CLOSED: Status[] = ["DEPLOYED", "PROC_DONE", "REJECTED", "WITHDRAWN"];

export function isClosed(status: Status): boolean {
  return CLOSED.includes(status);
}

// 예정일(plannedDate)을 쓰는 상태 — 개발/진행 두 계열의 "예정".
export function usesPlannedDate(status: Status): boolean {
  return status === "PLANNED" || status === "PROC_PLANNED";
}

export function stateLabel(status: Status): "열림" | "닫힘" {
  return isClosed(status) ? "닫힘" : "열림";
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  LOW: "낮음",
  MEDIUM: "보통",
  HIGH: "높음",
};

export const PRIORITY_STYLE: Record<Priority, string> = {
  LOW: "bg-slate-100 text-slate-600 border-slate-200",
  MEDIUM: "bg-slate-100 text-slate-700 border-slate-200",
  HIGH: "bg-orange-100 text-orange-800 border-orange-200",
};
