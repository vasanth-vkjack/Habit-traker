"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useHabits, useCreateHabit, useArchiveHabit } from "@/lib/queries/useHabits";

export default function HabitsPage() {
  const { data: habits = [], isLoading } = useHabits();
  const createHabit = useCreateHabit();
  const archiveHabit = useArchiveHabit();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("✅");

  const handleCreate = () => {
    if (!name.trim()) return;
    createHabit.mutate({ name, icon, frequencyType: "daily" });
    setName("");
    setIcon("✅");
  };

  return (
    <div className="p-6 max-w-2xl mx-auto flex flex-col gap-6">
      <h1 className="text-lg font-bold uppercase tracking-widest text-navy">My Habits</h1>

      <div className="flex gap-2">
        <Input value={icon} onChange={(e) => setIcon(e.target.value)} className="w-14 text-center" />
        <Input
          placeholder="New habit name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
        />
        <Button onClick={handleCreate} disabled={createHabit.isPending}>Add</Button>
      </div>

      {isLoading ? (
        <p className="text-sm">Loading…</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {habits.map((h) => (
            <li
              key={h._id}
              className="flex items-center justify-between border border-border bg-surface rounded-md px-3 py-2"
            >
              <span>{h.icon} {h.name}</span>
              <button
                onClick={() => archiveHabit.mutate(h._id)}
                className="text-xs underline text-navy"
              >
                Archive
              </button>
            </li>
          ))}
          {habits.length === 0 && <p className="text-sm">No habits yet — add your first one above.</p>}
        </ul>
      )}
    </div>
  );
}
