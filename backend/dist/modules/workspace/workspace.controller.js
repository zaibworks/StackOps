import prisma from "../../db.js";
import { createWorkspace, getMyWorkspace, inviteMember, getWorkspaceMembers, removeMember, updateWorkspace, getWorkspacebyId, leaveWorkspace, changeMemberRole, deleteWorkspace, lastOpenedUpdated, createInvitation, acceptInvitation, rejectInvitation, revokeInvitation, listAdminInvites, listReceivedInvites } from "./workspace.service.js";
export const createWorkspaceController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const userId = req.user.userId;
        const { name } = req.body;
        if (!name) {
            return res.status(400).json({ message: "Name required" });
        }
        const workspace = await createWorkspace(name, userId);
        res.status(201).json(workspace);
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(500).json({ message: e.message });
        }
    }
};
export const getMyWorkspaceController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const userId = req.user.userId;
        console.log(userId);
        const workspaces = await getMyWorkspace(userId);
        res.json(workspaces);
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(500).json({ message: e.message });
        }
    }
};
export const inviteMemberController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const { role, email } = req.body;
        const workspaceParams = req.params.workspaceId;
        if (typeof workspaceParams !== "string") {
            throw new Error("WorkspaceID is invalid");
        }
        const workspaceId = parseInt(workspaceParams);
        const adminId = req.user.userId;
        const invite = await inviteMember(adminId, workspaceId, email, role);
        res.status(201).json({ message: "Invitation sent successfully ", data: invite });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(500).json({ message: e.message });
        }
    }
};
export const getWorkspaceMembersController = async (req, res) => {
    try {
        const workspaceParams = req.params.workspaceId;
        if (typeof workspaceParams !== "string") {
            throw new Error("WorkspaceID is invalid");
        }
        const workspaceId = parseInt(workspaceParams);
        const members = await getWorkspaceMembers(workspaceId);
        res.json(members);
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(500).json({ message: e.message });
        }
    }
};
export const removeMemberController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const workspaceParams = req.params.workspaceId;
        const memberParams = req.params.memberId;
        if (typeof workspaceParams !== "string" || typeof memberParams !== "string") {
            throw new Error("Params IDs are invalid");
        }
        const workspaceId = parseInt(workspaceParams);
        const memberId = parseInt(memberParams);
        const adminId = req.user.userId;
        const deleteMember = await removeMember(adminId, workspaceId, memberId);
        res.json({ message: 'Member removed successfully' });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(500).json({ message: e.message });
        }
    }
};
export const updateWorkspaceController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const workspaceParams = req.params.workspaceId;
        if (typeof workspaceParams !== "string") {
            throw new Error("WorkspaceID is invalid");
        }
        const workspaceId = parseInt(workspaceParams);
        const adminId = req.user.userId;
        const { name } = req.body;
        const updated = await updateWorkspace(adminId, workspaceId, name);
        res.json({ message: 'Workspace name changed successfully', data: updated });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(500).json({ message: e.message });
        }
    }
};
export const getWorkspacebyIdController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const workspaceParams = req.params.workspaceId;
        if (typeof workspaceParams !== "string") {
            throw new Error("WorkspaceID is invalid");
        }
        const workspaceId = parseInt(workspaceParams);
        const userId = req.user.userId;
        const workspace = await getWorkspacebyId(userId, workspaceId);
        res.json({ message: "Workspace fetched successfully", data: workspace });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(500).json({ message: e.message });
        }
    }
};
export const leaveWorkspaceController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const workspaceParams = req.params.workspaceId;
        if (typeof workspaceParams !== "string") {
            throw new Error("WorkspaceID is invalid");
        }
        const workspaceId = parseInt(workspaceParams);
        const userId = req.user.userId;
        const leave = await leaveWorkspace(userId, workspaceId);
        res.json({ message: "You left workspace" });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(500).json({ message: e.message });
        }
    }
};
export const changeMemberRoleController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const workspaceParams = req.params.workspaceId;
        const memberParams = req.params.memberId;
        if (typeof workspaceParams !== "string" || typeof memberParams !== "string") {
            throw new Error("Params IDs are invalid");
        }
        const workspaceId = parseInt(workspaceParams);
        const memberId = parseInt(memberParams);
        const adminId = req.user.userId;
        const { role } = req.body;
        const member = await changeMemberRole(memberId, adminId, workspaceId, role);
        res.json({ message: "Role changed successfully", data: member });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(500).json({ message: e.message });
        }
    }
};
export const deleteWorkspaceController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const workspaceParams = req.params.workspaceId;
        if (typeof workspaceParams !== "string") {
            throw new Error("WorkspaceID is invalid");
        }
        const userId = req.user.userId;
        const workspaceId = parseInt(workspaceParams);
        const workspace = await deleteWorkspace(workspaceId, userId);
        res.json({ message: "Workspace deleted successfully", data: workspace.name });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(403).json({ message: e.message });
        }
    }
};
export const lastOpenedUpdatedController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const userId = req.user.userId;
        const workspaceParams = req.params.workspaceId;
        if (typeof workspaceParams !== "string") {
            throw new Error("WorkspaceID is invalid");
        }
        const workspaceId = parseInt(workspaceParams);
        await lastOpenedUpdated(userId, workspaceId);
        res.status(200).json({ message: "Workspace marked as opened" });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(400).json({ message: e.message });
        }
    }
};
export const createInvitationController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const userId = req.user.userId;
        const { workspaceParams } = req.params;
        const { role, email } = req.body;
        if (typeof workspaceParams !== "string") {
            throw new Error("WorkspaceID is invalid");
        }
        const workspaceId = parseInt(workspaceParams);
        const result = await createInvitation(userId, workspaceId, role, email);
        return res.status(201).json({
            message: "Invitation created successfully",
            ...result,
        });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(400).json({ message: e.message });
        }
    }
};
export const acceptInvitationController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const inviteIdParams = req.params.inviteId;
        const userId = req.user?.userId;
        if (typeof inviteIdParams != 'string') {
            throw new Error('InviteId is Invalid');
        }
        const inviteId = parseInt(inviteIdParams);
        const { workspaceId, role } = await acceptInvitation(inviteId, userId);
        res.status(200).json({ message: 'Invitation Accepted Successfully', workspaceId, role });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(400).json({ message: e.message });
        }
    }
};
export const rejectInvitationController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const inviteIdParams = req.params.inviteId;
        const userId = req.user?.userId;
        if (typeof inviteIdParams != 'string') {
            throw new Error('InviteId is Invalid');
        }
        const inviteId = parseInt(inviteIdParams);
        const { id, status } = await rejectInvitation(inviteId, userId);
        res.status(200).json({ message: 'Invitation Rejected Successfully', id });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(400).json({ message: e.message });
        }
    }
};
export const revokeInvitationController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const inviteIdParams = req.params.inviteId;
        const workspaceParams = req.params.workspaceId;
        const userId = req.user?.userId;
        if (typeof workspaceParams != 'string') {
            throw new Error('WorkspaceId is Invalid');
        }
        if (typeof inviteIdParams != 'string') {
            throw new Error('InviteId is Invalid');
        }
        const inviteId = parseInt(inviteIdParams);
        const workspaceId = parseInt(workspaceParams);
        const invite = await revokeInvitation(workspaceId, userId, inviteId);
        return res.status(200).json({ message: 'Invitation unsent successfully' });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(400).json({ message: e.message });
        }
    }
};
export const listAdminInvitesController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const workspaceParams = req.params.workspaceId;
        const userId = req.user?.userId;
        if (typeof workspaceParams != 'string') {
            throw new Error('WorkspaceId is Invalid');
        }
        const workspaceId = parseInt(workspaceParams);
        const invites = await listAdminInvites(workspaceId, userId);
        return res.status(200).json({ message: 'All members you invited', invites });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(400).json({ message: e.message });
        }
    }
};
export const listReceivedInvitesController = async (req, res) => {
    try {
        if (!req.user) {
            throw new Error("Unauthorized");
        }
        const userId = req.user?.userId;
        if (typeof userId != 'number') {
            throw new Error("UserId is invalid");
        }
        const invites = await listReceivedInvites(userId);
        return res.status(200).json({ message: 'All workspace invitations', invites });
    }
    catch (e) {
        if (e instanceof Error) {
            res.status(400).json({ message: e.message });
        }
    }
};
//# sourceMappingURL=workspace.controller.js.map