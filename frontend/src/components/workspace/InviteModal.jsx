import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { ChevronDown, Ellipsis,Ghost } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { div } from "motion/react-client";

const InviteModal = ({ workspaceId, onClose,onInviteSuccess }) => {
  const [inviteEmail, setinviteEmail] = useState("");
  const [inviteRole, setinviteRole] = useState("member");
  const [inviteError, setinviteError] = useState("");
  const [adminListError, setAdminListError] = useState("")
  const [inviting, setInviting] = useState(false);
  const [adminInvitations, setAdminInvitations] = useState([])
  const [loadingInvitations, setLoadingInvitations] = useState(false);

  const {user} = useAuth()

    const listAdminInvites = async()=>{
     setAdminListError("");
     setLoadingInvitations(true)
     try {
     const invitations = await api.get(`workspace/invitations/sentList/${workspaceId}`)
     setAdminInvitations(invitations?.data?.data)
     setLoadingInvitations(false)
     } catch (e) {
      setAdminListError(e?.response?.data?.message)
     }
  }

  const inviteMember = async () => {
    if (!inviteEmail.trim()) {
      return setinviteError("Email is required");
    }

    setinviteError("");
    setInviting(true);

    try {
      await api.post(`workspace/invitations/${workspaceId}/send`, {
        email: inviteEmail,
        role: inviteRole,
      });

      listAdminInvites()
      onInviteSuccess()
      setinviteEmail("");
      setinviteRole("member");
      onClose();
    } catch (e) {
      setinviteError(
        e?.response?.data?.message || "Invite failed"
      );
    } finally {
      setInviting(false);
    }
  };

  useEffect(() => {
  listAdminInvites()
  
  }, [workspaceId])

  
 const cancelInvite = async (inviteId) => {
  setAdminListError("");

  try {
    await api.post(
      `/workspace/invitations/${workspaceId}/revoke/${inviteId}`
    );

    await listAdminInvites();

  } catch (e) {
    setAdminListError(
      e?.response?.data?.message || "Cannot Cancel"
    );
  }
};
  



  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">

      {/* Modal */}
      <div className="flex h-[500px] w-full max-w-[600px] flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-black/20 shadow-2xl">

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between px-5 py-4">

          <div>
            <h2 className="text-xl font-semibold text-zinc-100">
              Invite Member
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Invite new members to your workspace by entering their
              email address and assigning an appropriate role. Expand
              your team, manage permissions, and collaborate seamlessly.
            </p>
          </div>

          <button
            onClick={onClose}
            className="ml-4 shrink-0 rounded-xl p-2 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
          >
            ✕
          </button>

        </div>

        {/* Invite Form */}
        <div className="flex shrink-0 items-end gap-3 px-4 pt-5">

          {/* Email */}
          <div className="min-w-0 flex-[2]">
            <input
              type="email"
              placeholder="Email Address"
              value={inviteEmail}
              onChange={(e) => setinviteEmail(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none focus:border-zinc-700"
            />
          </div>

          {/* Role */}
          <div className="w-28 shrink-0">
            <div className="relative">
              <select
                value={inviteRole}
                onChange={(e) => setinviteRole(e.target.value)}
                className="w-full appearance-none rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none focus:border-zinc-700"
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
            disabled={inviting}
            onClick={inviteMember}
            className="shrink-0 rounded-xl bg-orange-500 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {inviting ? "Inviting..." : "Invite Member"}
          </button>

        </div>

        {/* Error */}
        <div className="min-h-5 shrink-0 px-4 pt-1">
          {inviteError && (
            <p className="text-sm text-red-400">
              {inviteError}
            </p>
          )}
        </div>

        {/* Members Heading */}
        <div className="flex shrink-0 items-center px-4 py-3">
          <h2 className="text-xl font-semibold text-zinc-100">
            Members Invited
          </h2>
        </div>

        {/* Scrollable Member List */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4 custom-scrollbar">

          {/* Member Card */}
          {adminListError&&(
            <div className="ml-50 mt-20 flex items-center flex-col gap-3 text-red-500">
              {adminListError}
            </div>
          )}
          {loadingInvitations ? (
 <div className="ml-50 mt-20">
        <p className="font-bold">Loading Your Invitations...</p>
  </div>
) : adminInvitations.length === 0 ? (
  <div className="ml-50 mt-20 flex items-center flex-col gap-3">
        <Ghost size={35}/>
        <p className="font-bold">No Peding Invitations</p>
  </div>
) :( adminInvitations.map(inv => (
<div key={inv.id}
          className="flex shrink-0 w-full items-center justify-between gap-3 rounded-lg border border-zinc-800/80 bg-zinc-950/40 px-3 py-3 text-left transition-colors hover:border-zinc-700 hover:bg-zinc-950/80">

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

            <div className="flex shrink-0 items-center gap-4">

              <span className="shrink-0 rounded-md bg-amber-500/20 px-2 py-1 text-[10px] font-medium text-amber-400 sm:text-xs">
                {inv.role}
              </span>

             <button onClick={() => cancelInvite(inv.id)}
             className="shrink-0 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:border-red-500/40 hover:bg-red-500/20 hover:text-red-300">
            Cancel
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
