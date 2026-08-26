"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { APIURLS } from "@/lib/apiConstant";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function DailyMoodWidget() {
  const [mood, setMood] = useState<number | null>(null);
  const [motivation, setMotivation] = useState<number | null>(null);
  const qc = useQueryClient();

  const save = useMutation({
    mutationFn: async (patch: { mood?: number; motivation?: number }) =>
      apiClient.post(APIURLS.dailyEntries.upsert, { date: todayIso(), ...patch }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["analytics"] }),
  });

  const Scale = ({
    value,
    onPick,
  }: {
    value: number | null;
    onPick: (n: number) => void;
  }) => (
    <div className="flex gap-1">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          onClick={() => onPick(n)}
          className="w-6 h-6 rounded text-[11px] font-semibold"
          style={{
            background: value === n ? "#2E5079" : "#EAF1F8",
            color: value === n ? "#FBFDFF" : "#16263B",
          }}
        >
          {n}
        </button>
      ))}
    </div>
  );

  return (
    <div className="flex flex-wrap gap-6 px-4 py-3 border-b border-border bg-surface">
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-widest text-navy w-20">Mood</span>
        <Scale
          value={mood}
          onPick={(n) => {
            setMood(n);
            save.mutate({ mood: n });
          }}
        />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-widest text-navy w-20">Motivation</span>
        <Scale
          value={motivation}
          onPick={(n) => {
            setMotivation(n);
            save.mutate({ motivation: n });
          }}
        />
      </div>
    </div>
  );
}
