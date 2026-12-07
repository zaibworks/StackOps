import prisma from '../../db.js';
import createActivity from '../../utils/createActivity.js';
import { Role, InvitationStatus } from '@prisma/client';
export const createWorkspace = async (name, userId) => {
    const existingWorkspace = await prisma.workspace.findFirst({
        where: {
            name,
            members: {
                some: {
                    userId
                }
            }
        }
    });
    if (existingWorkspace) {
        throw new Error('Workspace already exists');
    }
    const workspace = await prisma.workspace.create({
        data: {
            name,
            members: {
                create: [
                    {
                        userId,
                        role: 'admin'
                    }
                ]
            }
        },
        include: {
            members: true
        }
    });
    await createActivity({
        userId,
        workspaceId: workspace.id,
        action: `Created workspace ${workspace.name}`
    });
    return workspace;
};
export const getMyWorkspace = async (userId) => {
    const memberships = await prisma.membership.findMany({
        where: { userId },
        orderBy: { lastOpenedAt: 'desc' },
        select: {
            role: true,
            workspace: {
                include: {
                    _count: {
                        select: {
                            members: true,
                            tasks: true
                        }
                    },
                    tasks: {
                        select: {
                            assignedToId: true,
                            status: true
                        }
                    }
                }
            }
        }
    });
    return memberships.map((m) => ({
        ...m.workspace,
        members: [{ role: m.role }]
    }));
};
// export const inviteMember = async(userId:number, workspaceId:number, email:string, role:Role)=>{
//      const  admin = await prisma.membership.findFirst({
//       where:{
//         userId,
//        workspaceId,
//         role:'admin'
//       }
//      })
//      if (!admin) {
//   throw new Error("Cannot invite: User is not admin")
// }
//      const invitedUser = await prisma.user.findUnique({
//        where:{
//         email
//        }
//      })
//      if (!invitedUser) {
//   throw new Error("User do not exist")
// }
// const existingMember = await prisma.membership.findUnique({
//   where:{
//     userId_workspaceId:{
//       userId:invitedUser.id,
//       workspaceId
//     }
//   }
// })
// if (existingMember) {
//  throw new Error("User is already a member")
// }
// const newMember = await prisma.membership.create({
//   data:{
//    userId:invitedUser.id,
//    workspaceId,
//    role
//   }
// })
// await createActivity({
//   userId,
//   workspaceId,
//   action: `Invited ${invitedUser.name} as ${role}`
// })
// return newMember
// }
export const getWorkspaceMembers = async (workspaceId) => {
    const allUsers = await prisma.membership.findMany({
        where: { workspaceId },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            }
        }
    });
    return allUsers;
};
export const removeMember = async (adminId, workspaceId, membershipId) => {
    const admin = await prisma.membership.findFirst({
        where: {
            userId: adminId,
            workspaceId: workspaceId,
            role: 'admin'
        }
    });
    if (!admin) {
        throw new Error('Not allowed: You are not the admin');
    }
    const member = await prisma.membership.findUnique({
        where: {
            id: membershipId
        }, include: {
            user: true
        }
    });
    if (!member) {
        throw new Error('Member do not exist');
    }
    if (member.userId === adminId) {
        throw new Error('Can not remove yourself');
    }
    const deleteMember = await prisma.membership.delete({
        where: {
            id: membershipId
        }
    });
    const workspace = await prisma.workspace.findUnique({
        where: {
            id: workspaceId
        }
    });
    if (!workspace) {
        throw new Error("Worksapce is unidentifiable");
    }
    await createActivity({
        userId: adminId,
        workspaceId: workspaceId,
        action: `Removed ${member.user.name} from ${workspace.name}`
    });
    return deleteMember;
};
export const updateWorkspace = async (adminId, workspaceId, name) => {
    const admin = await prisma.membership.findFirst({
        where: {
            userId: adminId,
            workspaceId: workspaceId,
            role: 'admin'
        }
    });
    if (!admin) {
        throw new Error('Not allowed: You are not the admin');
    }
    const workspace = await prisma.workspace.findUnique({
        where: {
            id: workspaceId
        }
    });
    if (!workspace) {
        throw new Error("Workspace is unidentifiable");
    }
    const updateName = await prisma.workspace.update({
        where: {
            id: workspaceId
        }, data: {
            name: name
        }
    });
    await createActivity({
        userId: adminId,
        workspaceId: workspaceId,
        action: `Renamed workspace from ${workspace.name} to ${updateName.name}`
    });
    return updateName;
};
export const getWorkspacebyId = async (userId, workspaceId) => {
    return await prisma.workspace.findUnique({
        where: { id: workspaceId },
        include: {
            members: {
                include: {
                    user: { select: { id: true, name: true, email: true } }
                }
            },
            tasks: { orderBy: { updatedAt: 'desc' },
                include: {
                    assignedTo: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }, user: {
                        select: { id: true, name: true, email: true }
                    }
                }
            }
        }
    });
};
export const leaveWorkspace = async (userId, workspaceId) => {
    const membership = await prisma.membership.findFirst({
        where: {
            workspaceId: workspaceId,
            userId: userId
        }, include: {
            user: true
        }
    });
    if (!membership) {
        throw new Error("You are not a member");
    }
    const isAdmin = membership.role === 'admin';
    const adminCount = await prisma.membership.count({
        where: {
            workspaceId: Number(workspaceId),
            role: "admin"
        }
    });
    if (isAdmin && adminCount === 1) {
        throw new Error('Transfer ownsership before leaving');
    }
    const workspace = await prisma.workspace.findUnique({
        where: {
            id: workspaceId
        }
    });
    if (!workspace) {
        throw new Error("Workspace is unidentifiable");
    }
    await createActivity({
        userId,
        workspaceId: workspaceId,
        action: `Left workspace ${workspace.name}`
    });
    return await prisma.membership.delete({
        where: {
            id: membership.id
        }
    });
};
export const changeMemberRole = async (memberId, adminId, workspaceId, role) => {
    const admin = await prisma.membership.findFirst({
        where: {
            userId: adminId,
            workspaceId: workspaceId,
            role: 'admin'
        }
    });
    const member = await prisma.membership.findFirst({
        where: {
            userId: memberId,
            workspaceId
        },
        include: {
            user: true
        }
    });
    if (!member) {
        throw new Error("Member is unidentifiable");
    }
    if (!admin) {
        throw new Error('Not allowed: You are not the admin');
    }
    else if (adminId === memberId) {
        throw new Error('You can not chagne your own role');
    }
    const update = await prisma.membership.update({
        where: {
            id: memberId,
            workspaceId: workspaceId
        }, data: {
            role
        }
    });
    await createActivity({
        userId: adminId,
        workspaceId: workspaceId,
        action: `Changed ${member.user.name}  role from ${member.role} to ${role}`
    });
    return update;
};
export const deleteWorkspace = async (workspaceId, userId) => {
    const isAdmin = await prisma.membership.findFirst({
        where: {
            userId,
            workspaceId,
            role: "admin"
        }, include: {
            user: true,
            workspace: true
        }
    });
    if (!isAdmin) {
        throw new Error("Not admin, You cannot delete this workspace");
    }
    await createActivity({
        userId: userId,
        workspaceId: workspaceId,
        action: `${isAdmin.user.name}  deleted workspace ${isAdmin.workspace.name}`
    });
    const deletetion = await prisma.workspace.delete({
        where: {
            id: workspaceId
        }
    });
    return deletetion;
};
export const lastOpenedUpdated = async (userId, workspaceId) => {
    const updated = await prisma.membership.update({
        where: {
            userId_workspaceId: {
                userId: Number(userId),
                workspaceId: Number(workspaceId)
            }
        },
        data: {
            lastOpenedAt: new Date()
        }
    });
};
export const createInvitation = async (userId, workspaceId, role, email) => {
    // 2) pehle admin check (non-admin ko ye na pata chale ki user exist karta hai ya nahi)
    const admin = await prisma.membership.findUnique({
        where: { userId_workspaceId: { userId, workspaceId } },
    });
    if (!admin || admin.role !== "admin") {
        throw new Error("Only workspace admins can send invitations");
    }
    // 3) invited user exist karta hai?
    const invitedUser = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: { id: true },
    });
    if (!invitedUser) {
        throw new Error("User does not exist");
    }
    const invitedUserId = invitedUser.id;
    if (userId === invitedUserId) {
        throw new Error("You cannot invite yourself");
    }
    // 4) already member to nahi?
    const existingMember = await prisma.membership.findUnique({
        where: { userId_workspaceId: { userId: invitedUserId, workspaceId } },
    });
    if (existingMember) {
        throw new Error("User is already a member");
    }
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return await prisma.$transaction(async (tx) => {
        // purani expired PENDING invite ko EXPIRED kar do, warna wo naya invite block karegi
        await tx.workspaceInvite.updateMany({
            where: {
                workspaceId,
                invitedUserId,
                status: "PENDING",
                expiresAt: { lte: now },
            },
            data: { status: "EXPIRED" },
        });
        const existingInvitation = await tx.workspaceInvite.findFirst({
            where: { workspaceId, invitedUserId, status: "PENDING" },
        });
        if (existingInvitation) {
            throw new Error("Invitation already pending");
        }
        const invitation = await tx.workspaceInvite.create({
            data: { workspaceId, invitedUserId, invitedBy: userId, role, expiresAt },
        });
        return {
            invitation: {
                id: invitation.id,
                invitedUserId: invitation.invitedUserId,
                role: invitation.role,
                status: invitation.status,
                expiresAt: invitation.expiresAt,
            },
        };
    });
};
export const acceptInvitation = async (inviteId, userId) => {
    const currentUser = await prisma.user.findUnique({
        where: { id: userId },
    });
    if (!currentUser) {
        throw new Error("No logged in User");
    }
    return prisma.$transaction(async (tx) => {
        const invite = await tx.workspaceInvite.findFirst({
            where: {
                id: inviteId,
                invitedUserId: currentUser.id
            },
        });
        if (!invite) {
            throw new Error("Invitation not found");
        }
        if (invite.status !== "PENDING") {
            throw new Error(`Invitation already ${invite.status.toLowerCase()}`);
        }
        if (invite.expiresAt <= new Date()) {
            throw new Error("Invitation has expired");
        }
        // double-click / parallel request se bachne ke liye
        const { count } = await tx.workspaceInvite.updateMany({
            where: {
                id: invite.id,
                status: "PENDING",
                expiresAt: { gt: new Date() },
            },
            data: { status: "ACCEPTED" },
        });
        if (count !== 1) {
            throw new Error("Invitation is no longer valid");
        }
        const membership = await tx.membership.upsert({
            where: {
                userId_workspaceId: {
                    userId,
                    workspaceId: invite.workspaceId,
                },
            },
            update: {}, // already member hai to role change nhi krna hai
            create: {
                userId,
                workspaceId: invite.workspaceId,
                role: invite.role,
            },
        });
        await createActivity({
            userId,
            workspaceId: invite.workspaceId,
            action: `Invited ${currentUser.name} as ${invite.role}`
        });
        return {
            workspaceId: membership.workspaceId,
            role: membership.role,
        };
    });
};
export const rejectInvitation = async (inviteId, userId) => {
    const currentUser = await prisma.user.findUnique({
        where: { id: userId },
    });
    if (!currentUser) {
        throw new Error("No logged in User");
    }
    return prisma.$transaction(async (tx) => {
        const invite = await tx.workspaceInvite.findFirst({
            where: {
                id: inviteId,
                invitedUserId: currentUser.id
            },
        });
        if (!invite) {
            throw new Error("Invitation not found");
        }
        if (invite.status !== "PENDING") {
            throw new Error(`Invitation already ${invite.status.toLowerCase()}`);
        }
        if (invite.expiresAt <= new Date()) {
            throw new Error("Invitation has expired");
        }
        const { count } = await tx.workspaceInvite.updateMany({
            where: {
                id: invite.id,
                status: "PENDING",
                expiresAt: { gt: new Date() },
            },
            data: { status: "DECLINED" },
        });
        if (count !== 1) {
            throw new Error("Invitation is no longer valid");
        }
        return {
            id: invite.id,
            status: "DECLINED"
        };
    });
};
export const revokeInvitation = async (workspaceId, inviteId, userId) => {
    const admin = await prisma.membership.findFirst({
        where: {
            userId,
            workspaceId,
            role: 'admin'
        }
    });
    if (!admin) {
        throw new Error('Only admin can cancel invitation');
    }
    const { count } = await prisma.workspaceInvite.updateMany({
        where: {
            id: inviteId,
            workspaceId,
            invitedBy: userId,
            status: "PENDING"
        },
        data: { status: "REVOKED" },
    });
    if (count !== 1)
        throw new Error("Pending invitation not found");
    return { id: inviteId, status: "REVOKED" };
};
export const listAdminInvites = async (userId, workspaceId) => {
    const admin = await prisma.membership.findFirst({
        where: {
            userId,
            workspaceId,
            role: 'admin'
        }
    });
    if (!admin) {
        throw new Error('Only Admin can view sent invitations');
    }
    return prisma.workspaceInvite.findMany({
        where: {
            invitedBy: userId,
            status: 'PENDING',
            workspaceId,
            expiresAt: { gt: new Date() },
        },
        select: {
            id: true,
            invitedUserId: true,
            role: true,
            status: true,
            expiresAt: true,
            createdAt: true,
            invitee: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                }
            }
        },
        orderBy: { createdAt: 'desc' },
    });
};
export const listReceivedInvites = async (userId) => {
    const currentUser = await prisma.user.findUnique({
        where: { id: userId },
    });
    if (!currentUser) {
        throw new Error("No logged in User");
    }
    return prisma.workspaceInvite.findMany({
        where: {
            invitedUserId: currentUser.id,
            status: "PENDING",
            expiresAt: { gt: new Date() },
        },
        select: {
            id: true,
            role: true,
            status: true,
            expiresAt: true,
            createdAt: true,
            workspace: { select: { id: true, name: true } },
            inviter: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                }
            }
        },
        orderBy: { createdAt: "desc" },
    });
};
export const newFunc = () => {
};
//# sourceMappingURL=workspace.service.js.map