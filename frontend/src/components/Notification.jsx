import {
X,
Bell,
Users,
Clock,
CheckCircle2,
Inbox,
AlertCircle,
} from "lucide-react";

import api from "../api/axios";
import { useCallback, useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";

const Notification = ({ onClose, isOpen }) => {
const [invitations, setInvitations] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [actionLoading, setActionLoading] = useState(null);
const [actionError, setActionError] = useState("");

// Fetch invitations
const receivedInvitations = useCallback(async () => {
try {
setLoading(true);
setError("");

  const response = await api.get(
    "/workspace/invitations/gotList"
  );

  setInvitations(response.data.data || []);
} catch (e) {
  console.error("Failed to fetch invitations:", e);

  setError(
    e.response?.data?.message ||
    "Unable to load invitations. Please try again."
  );
} finally {
  setLoading(false);
}

}, []);

// Fetch whenever modal opens
useEffect(() => {
if (isOpen) {
receivedInvitations();
}
}, [isOpen, receivedInvitations]);

// Accept invitation
const acceptInvitation = async (inviteId) => {
try {
setActionLoading(inviteId);
setActionError("");

  await api.post(
    `/workspace/invitations/accept/${inviteId}`
  );

  setInvitations((prev) =>
    prev.filter((item) => item.id !== inviteId)
  );
} catch (e) {
  console.error("Accept invitation failed:", e);

  setActionError(
    e.response?.data?.message ||
    "Failed to accept invitation. Please try again."
  );
} finally {
  setActionLoading(null);
}

};

// Reject invitation
const rejectInvitation = async (inviteId) => {
try {
setActionLoading(inviteId);
setActionError("");

  await api.post(
    `/workspace/invitations/reject/${inviteId}`
  );

  setInvitations((prev) =>
    prev.filter((item) => item.id !== inviteId)
  );
} catch (e) {
  console.error("Reject invitation failed:", e);

  setActionError(
    e.response?.data?.message ||
    "Failed to decline invitation. Please try again."
  );
} finally {
  setActionLoading(null);
}

};

if (!isOpen) return null;

return (
<div    onClick={onClose}    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"  >

<div
onClick={(e) => e.stopPropagation()}
className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl">

    {/* Header */}
    <div className="flex shrink-0 items-center justify-between border-b border-zinc-800 px-6 py-5">

      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-400/10 text-orange-400">
          <Bell size={22} />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-white">
            Notifications
          </h2>

          <p className="mt-0.5 text-sm text-zinc-500">
            Your workspace invitations
          </p>
        </div>
      </div>

      <button
        onClick={onClose}
        className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
      >
        <X size={21} />
      </button>

    </div>

    {/* Invitation Count */}
    <div className="flex shrink-0 items-center justify-between px-6 py-4">

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-zinc-300">
          Workspace Invitations
        </span>

        <span className="rounded-full bg-orange-400/10 px-2.5 py-0.5 text-xs font-semibold text-orange-400">
          {invitations.length}
        </span>
      </div>

      <span className="text-xs text-zinc-500">
        Pending invitations
      </span>

    </div>

    {/* Invitation List */}
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-6 pb-6">

      {/* Loading State */}
      {loading && (
        <div className="flex min-h-52 items-center justify-center">
          <div className="flex flex-col items-center gap-3">

            <div className="h-7 w-7 animate-spin rounded-full border-2 border-zinc-700 border-t-orange-400" />

            <p className="text-sm text-zinc-400">
              Loading your invitations...
            </p>

          </div>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex min-h-52 flex-col items-center justify-center gap-3 text-center">

          <AlertCircle size={35} className="text-red-400" />

          <p className="text-sm text-red-400">
            {error}
          </p>

          <button
            onClick={receivedInvitations}
            className="rounded-lg bg-zinc-800 px-4 py-2 text-sm text-white transition hover:bg-zinc-700"
          >
            Try Again
          </button>

        </div>
      )}

      {/* Empty State */}
      {!loading && !error && invitations.length === 0 && (
        <div className="flex min-h-64 flex-col items-center justify-center text-center">

          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 text-zinc-500">
            <Inbox size={30} />
          </div>

          <h3 className="text-base font-semibold text-zinc-200">
            No invitations yet
          </h3>

          <p className="mt-2 max-w-xs text-sm leading-relaxed text-zinc-500">
            You're all caught up! When someone invites you to a workspace,
            you'll find it here.
          </p>

        </div>
      )}

      {/* Action Error */}
      {!loading && actionError && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {actionError}
        </div>
      )}

      {/* Invitation Cards */}
      {!loading && !error && invitations.map((invitation) => (
        <div
          key={invitation.id}
          className="group relative rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 transition hover:border-orange-400/40 hover:bg-zinc-900"
        >

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

            {/* Workspace Icon */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-400/10 text-orange-400">
              <Users size={23} />
            </div>

            {/* Invitation Details */}
            <div className="min-w-0 flex-1">

              <h3 className="font-semibold text-white">
                {invitation.workspace.name}
              </h3>

              <p className="mt-1 text-sm text-zinc-400">
                Invited by{" "}
                <span className="font-medium text-zinc-300">
                  {invitation.inviter.name}
                </span>
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500">

                <span className="flex items-center gap-1">
                  <Clock size={13} />

                  {formatDistanceToNow(
                    new Date(invitation.createdAt),
                    { addSuffix: true }
                  )}
                </span>

              </div>
            </div>

            {/* Actions */}
            <div className="flex shrink-0 items-center gap-2">

              <button
                disabled={actionLoading !== null}
                onClick={() => acceptInvitation(invitation.id)}
                className="rounded-lg bg-orange-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-orange-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionLoading === invitation.id
                  ? "Please wait..."
                  : "Accept"}
              </button>

              <button
                disabled={actionLoading !== null}
                onClick={() => rejectInvitation(invitation.id)}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Decline
              </button>

            </div>

          </div>
        </div>
      ))}

    </div>

    {/* Footer */}
    <div className="shrink-0 border-t border-zinc-800 bg-zinc-900/40 px-6 py-4">

      <div className="flex items-center justify-center gap-2 text-sm text-zinc-500">

        <CheckCircle2 size={15} className="text-orange-400" />

        {invitations.length === 0 && !loading && !error
          ? "You're all caught up!"
          : "Manage your workspace invitations here"}

      </div>

    </div>

  </div>
</div>

);
};

export default Notification;
