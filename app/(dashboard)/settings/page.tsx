"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { APIURLS } from "@/lib/apiConstant";
import {
  useMe,
  useUpdateSettings,
  useDeleteAccount,
} from "@/lib/queries/useUser";

export default function SettingsPage() {
  const { data: me, isLoading } = useMe();
  const updateSettings = useUpdateSettings();
  const deleteAccount = useDeleteAccount();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (isLoading || !me) {
    return <div className="p-6 text-sm text-navy-mid">Loading settings…</div>;
  }

  return (
    <div className="p-6 max-w-md mx-auto flex flex-col gap-6">
      <h1 className="text-lg font-bold uppercase tracking-widest text-navy">
        Settings
      </h1>

      <div className="flex items-center justify-between border border-border bg-surface rounded-md px-3 py-2">
        <span className="text-sm font-medium">Week starts on</span>
        <div className="flex gap-2">
          {[
            { label: "Sun", value: 0 as const },
            { label: "Mon", value: 1 as const },
          ].map((opt) => (
            <Button
              key={opt.value}
              variant={
                me.settings.weekStartDay === opt.value ? "default" : "outline"
              }
              size="sm"
              onClick={() => updateSettings.mutate({ weekStartDay: opt.value })}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border border-border bg-surface rounded-md px-3 py-2">
        <span className="text-sm font-medium">Default reminder time</span>
        <input
          type="time"
          value={me.settings.defaultReminderTime ?? ""}
          onChange={(e) =>
            updateSettings.mutate({
              defaultReminderTime: e.target.value || null,
            })
          }
          className="text-sm border border-border rounded-md px-2 py-1 bg-cream"
        />
      </div>

      <div className="flex items-center justify-between border border-border bg-surface rounded-md px-3 py-2">
        <div>
          <div className="text-sm font-medium">Compact grid</div>
          <div className="text-xs text-navy-mid">
            Denser rows on the habit grid
          </div>
        </div>
        <Button
          variant={me.settings.compactMode ? "default" : "outline"}
          size="sm"
          onClick={() =>
            updateSettings.mutate({ compactMode: !me.settings.compactMode })
          }
        >
          {me.settings.compactMode ? "On" : "Off"}
        </Button>
      </div>

      <a href={APIURLS.user.export} className="text-sm underline text-navy">
        Export my data (JSON)
      </a>

      {!confirmingDelete ? (
        <Button
          variant="outline"
          className="text-red-600 border-red-300"
          onClick={() => setConfirmingDelete(true)}
        >
          Delete account
        </Button>
      ) : (
        <div className="border border-red-300 rounded-md p-3 flex flex-col gap-2">
          <p className="text-sm text-red-700">
            This permanently deletes your account, habits, logs, and mood
            history. This can&apos;t be undone.
          </p>
          <div className="flex gap-2">
            <Button
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteAccount.mutate()}
              disabled={deleteAccount.isPending}
            >
              {deleteAccount.isPending ? "Deleting…" : "Yes, delete everything"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
