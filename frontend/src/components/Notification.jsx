
import { X, Bell, Users, Clock, CheckCircle2 } from "lucide-react";
import api from "../api/axios"

const invitations = [
  {
    id: 1,
    workspace: "DevSquad Workspace",
    invitedBy: "Aman Patel",
    time: "2 min ago",
    members: "12 members",
    unread: true,
  },
  {
    id: 2,
    workspace: "Project Alpha",
    invitedBy: "Rohan Singh",
    time: "15 min ago",
    members: "8 members",
    unread: false,
  },
  {
    id: 3,
    workspace: "Design Studio",
    invitedBy: "Rahul Sharma",
    time: "1 hour ago",
    members: "5 members",
    unread: false,
  },
];

const Notification = ({onClose}) => {

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">

      {/* Modal */}
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-5">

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

          <button onClick={onClose}
          className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-white">
            <X size={21} />
          </button>

        </div>

        {/* Invitation Count */}
        <div className="flex items-center justify-between px-6 py-4">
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
        <div className="max-h-[430px] space-y-3 overflow-y-auto px-6 pb-6">

          {invitations.map((invitation) => (
            <div
              key={invitation.id}
              className="group relative rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 transition hover:border-orange-400/40 hover:bg-zinc-900"
            >
              {/* Unread Indicator */}
              {invitation.unread && (
                <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-orange-400" />
              )}

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                {/* Workspace Icon */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-400/10 text-orange-400">
                  <Users size={23} />
                </div>

                {/* Invitation Details */}
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-white">
                    {invitation.workspace}
                  </h3>

                  <p className="mt-1 text-sm text-zinc-400">
                    Invited by{" "}
                    <span className="font-medium text-zinc-300">
                      {invitation.invitedBy}
                    </span>
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Clock size={13} />
                      {invitation.time}
                    </span>

                    <span>{invitation.members}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-2">
                  <button className="rounded-lg bg-orange-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-orange-300">
                    Accept
                  </button>

                  <button className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400">
                    Decline
                  </button>
                </div>

              </div>
            </div>
          ))}

        </div>

        {/* Footer */}
        <div className="border-t border-zinc-800 bg-zinc-900/40 px-6 py-4">
          <div className="flex items-center justify-center gap-2 text-sm text-zinc-500">
            <CheckCircle2 size={15} className="text-orange-400" />
            You're all caught up with your invitations
          </div>
        </div>

      </div>
    </div>
  );
};

export default Notification;
