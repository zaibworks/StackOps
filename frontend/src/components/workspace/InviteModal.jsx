import React, { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import { ChevronDown, Ghost, LoaderCircle, RefreshCw } from "lucide-react";

const InviteModal = ({ workspaceId, onClose, onInviteSuccess }) => {
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");

  const [inviteError, setInviteError] = useState("");
  const [adminListError, setAdminListError] = useState("");

  const [inviting, setInviting] = useState(false);
  const [adminInvitations, setAdminInvitations] = useState([]);
  const [loadingInvitations, setLoadingInvitations] = useState(true);

  const [cancelLoadingId, setCancelLoadingId] = useState(null);

  // Fetch sent invitations
  const listAdminInvites = useCallback(async () => {
    setAdminListError("");
    setLoadingInvitations(true);

    try {
      const response = await api.get(
        `workspace/invitations/sentList/${workspaceId}`
      );

      const invitations = response?.data?.data;

      setAdminInvitations(
        Array.isArray(invitations) ? invitations : []
      );
    } catch (error) {
      setAdminListError(
        error?.response?.data?.message ||
          "Failed to load invitations. Please try again."
      );
    } finally {
      setLoadingInvitations(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    listAdminInvites();
  }, [listAdminInvites]);

  // Send invitation
  const inviteMember = async () => {
    if (!inviteEmail.trim()) {
      setInviteError("Email is required.");
      return;
    }

    setInviteError("");
    setInviting(true);

    try {
      await api.post(`workspace/invitations/${workspaceId}/send`, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });

      setInviteEmail("");
      setInviteRole("member");

      onInviteSuccess?.();
      onClose();
    } catch (error) {
      setInviteError(
        error?.response?.data?.message || "Invite failed. Please try again."
      );
    } finally {
      setInviting(false);
    }
  };

  // Cancel invitation
  const cancelInvite = async (inviteId) => {
    setAdminListError("");
    setCancelLoadingId(inviteId);

    try {
      await api.post(
        `workspace/invitations/${workspaceId}/revoke/${inviteId}`
      );

      // Update UI immediately
      setAdminInvitations((prev) =>
        prev.filter((inv) => inv.id !== inviteId)
      );

      onInviteSuccess?.();
    } catch (error) {
      setAdminListError(
        error?.response?.data?.message ||
          "Unable to cancel invitation. Please try again."
      );
    } finally {
      setCancelLoadingId(null);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      {/* Modal */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] h-full w-full max-w-[600px] flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold text-zinc-100">
              Invite Member
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Invite new members to your workspace by entering their
              email address and assigning an appropriate role.
              Expand your team and collaborate seamlessly.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-xl p-2 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
          >
            ✕
          </button>
        </div>

        {/* Invite Form */}
        <div className="flex shrink-0 flex-col gap-3 px-4 pt-3 sm:flex-row sm:items-end">
          {/* Email */}
          <div className="min-w-0 flex-[2]">
            <input
              type="email"
              placeholder="Email Address"
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                setInviteError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !inviting) {
                  inviteMember();
                }
              }}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 outline-none transition-colors placeholder:text-zinc-600 focus:border-zinc-600"
            />
          </div>

          {/* Role */}
          <div className="w-full shrink-0 sm:w-28">
            <div className="relative">
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="w-full appearance-none rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 outline-none focus:border-zinc-600"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>

              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />
            </div>
          </div>

          {/* Invite Button */}
          <button
            type="button"
            disabled={inviting}
            onClick={inviteMember}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {inviting && (
              <LoaderCircle size={16} className="animate-spin" />
            )}

            {inviting ? "Inviting..." : "Invite Member"}
          </button>
        </div>

        {/* Invite Error */}
        <div className="min-h-6 shrink-0 px-4 pt-1">
          {inviteError && (
            <p className="text-sm text-red-400">{inviteError}</p>
          )}
        </div>

        {/* Members Heading */}
        <div className="flex shrink-0 items-center justify-between px-4 py-3">
          <h2 className="text-lg font-semibold text-zinc-100">
            Members Invited
          </h2>

          <button
            type="button"
            onClick={listAdminInvites}
            disabled={loadingInvitations}
            title="Refresh invitations"
            className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loadingInvitations ? "animate-spin" : ""}
            />
          </button>
        </div>

        {/* Invitation List */}
        <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4">
          {/* Loading State */}
          {loadingInvitations ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-zinc-500">
              <LoaderCircle
                size={30}
                className="animate-spin text-orange-400"
              />

              <p className="text-sm font-medium">
                Loading invitations...
              </p>
            </div>
          ) : adminListError ? (
            /* Error State */
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-red-400">
                {adminListError}
              </p>

              <button
                type="button"
                onClick={listAdminInvites}
                className="flex items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-zinc-800"
              >
                <RefreshCw size={14} />
                Try Again
              </button>
            </div>
          ) : adminInvitations.length === 0 ? (
            /* Empty State */
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center text-zinc-500">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900">
                <Ghost size={28} />
              </div>

              <div>
                <p className="font-semibold text-zinc-300">
                  No Pending Invitations
                </p>

                <p className="mt-1 text-xs text-zinc-500">
                  Invitations you send will appear here.
                </p>
              </div>
            </div>
          ) : (
            /* Invitation Cards */
            adminInvitations.map((inv) => (
              <div
                key={inv.id}
                className="flex w-full shrink-0 items-center justify-between gap-3 rounded-lg border border-zinc-800/80 bg-zinc-900/40 px-3 py-3 transition-colors hover:border-zinc-700 hover:bg-zinc-900/80"
              >
                {/* User Info */}
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-orange-500/15 bg-orange-500/10 text-sm font-semibold text-orange-400">
                    {inv.invitee?.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-200">
                      {inv.invitee?.name || "Unknown User"}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {inv.invitee?.email || "No email"}
                    </p>
                  </div>
                </div>

                {/* Role + Cancel */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                  <span className="shrink-0 rounded-md bg-amber-500/20 px-2 py-1 text-[10px] font-medium capitalize text-amber-400 sm:text-xs">
                    {inv.role}
                  </span>

                  <button
                    type="button"
                    disabled={cancelLoadingId === inv.id}
                    onClick={() => cancelInvite(inv.id)}
                    className="flex shrink-0 items-center justify-center gap-1 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:border-red-500/40 hover:bg-red-500/20 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {cancelLoadingId === inv.id ? (
                      <>
                        <LoaderCircle
                          size={13}
                          className="animate-spin"
                        />
                        Cancelling...
                      </>
                    ) : (
                      "Cancel"
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default InviteModal;