import express from 'express'
import authMiddlware from '../middleware/auth.middleware.js'
import { createWorkspaceController,
    getMyWorkspaceController,
    inviteMemberController,
    getWorkspaceMembersController,
    removeMemberController,
    updateWorkspaceController,
    getWorkspacebyIdController,
    leaveWorkspaceController,
    changeMemberRoleController,
    deleteWorkspaceController,
    lastOpenedUpdatedController,
    createInvitationController,
    acceptInvitationController,
    rejectInvitationController,
    revokeInvitationController,
    listAdminInvitesController,
    listReceivedInvitesController
} from './workspace.controller.js'

import { workspaceMemberMiddlware } from '../middleware/workspace.middleware.js'
import { validate} from '../middleware/validation.middleware.js'
import { createWorkspaceSchema, updateWorkspaceSchema } from './workspace.schema.js'

const router = express.Router()

router.post('/',authMiddlware,validate(createWorkspaceSchema,"Workspace creation failed"),createWorkspaceController)
router.get('/',authMiddlware,getMyWorkspaceController)
router.post('/:workspaceId/invite',authMiddlware,inviteMemberController)
router.get('/:workspaceId/members',authMiddlware,workspaceMemberMiddlware,getWorkspaceMembersController)
router.delete('/:workspaceId/members/:memberId',authMiddlware,workspaceMemberMiddlware,removeMemberController)
router.put('/:workspaceId', authMiddlware,validate(updateWorkspaceSchema,"Workspace updation failed") ,workspaceMemberMiddlware, updateWorkspaceController)
router.put('/:workspaceId/member/:memberId',authMiddlware,workspaceMemberMiddlware,changeMemberRoleController)
router.delete('/:workspaceId/leave',authMiddlware,workspaceMemberMiddlware,leaveWorkspaceController)
router.get('/:workspaceId',authMiddlware,workspaceMemberMiddlware,getWorkspacebyIdController)
router.delete('/:workspaceId',authMiddlware,workspaceMemberMiddlware,deleteWorkspaceController)
router.patch('/:workspaceId/open',authMiddlware,workspaceMemberMiddlware,lastOpenedUpdatedController)
router.post('/invitations/:workspaceId/send',authMiddlware,createInvitationController)
router.post('/invitations/accept/:inviteId',authMiddlware,acceptInvitationController)
router.post('/invitations/reject/:inviteId',authMiddlware,rejectInvitationController)
router.post('/invitations/:workspaceId/revoke/:inviteId',authMiddlware,revokeInvitationController)
router.get('/invitations/sentList/:workspaceId',authMiddlware,listAdminInvitesController)
router.get('/invitations/gotList',authMiddlware,rejectInvitationController)





export default router