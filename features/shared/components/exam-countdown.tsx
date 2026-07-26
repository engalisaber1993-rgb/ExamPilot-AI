"use client";

import * as React from "react";

type ExamCountdownProps = {
  examDate: string | Date;
  className?: string;
};

function calculateDaysUntilExam(examDate: string | Date, nowMs: number) {
  const target = new Date(examDate).getTime();
  return Math.ceil((target - nowMs) / (1000 * 60 * 60 * 24));
}

function subscribeToTime() {
  return () => {};
}

function getClientTimeSnapshot() {
  return Date.now();
}

function getServerTimeSnapshot() {
  return 0;
}

export function ExamCountdown({ examDate, className }: ExamCountdownProps) {
  const nowMs = React.useSyncExternalStore(
    subscribeToTime,
    getClientTimeSnapshot,
    getServerTimeSnapshot,
  );

  if (nowMs === 0) {
    return <span className={className}>—</span>;
  }

  return (
    <span className={className}>{calculateDaysUntilExam(examDate, nowMs)}</span>
  );
}
