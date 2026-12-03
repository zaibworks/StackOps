/*
  Warnings:

  - You are about to drop the column `email` on the `WorkspaceInvite` table. All the data in the column will be lost.
  - You are about to drop the column `tokenHash` on the `WorkspaceInvite` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "WorkspaceInvite_email_status_idx";

-- DropIndex
DROP INDEX "WorkspaceInvite_invitedBy_idx";

-- DropIndex
DROP INDEX "WorkspaceInvite_tokenHash_key";

-- DropIndex
DROP INDEX "WorkspaceInvite_workspaceId_status_idx";

-- AlterTable
ALTER TABLE "WorkspaceInvite" DROP COLUMN "email",
DROP COLUMN "tokenHash";

-- CreateIndex
CREATE INDEX "WorkspaceInvite_invitedUserId_status_idx" ON "WorkspaceInvite"("invitedUserId", "status");

-- CreateIndex
CREATE INDEX "WorkspaceInvite_workspaceId_invitedBy_status_idx" ON "WorkspaceInvite"("workspaceId", "invitedBy", "status");

-- CreateIndex
CREATE INDEX "WorkspaceInvite_expiresAt_idx" ON "WorkspaceInvite"("expiresAt");
