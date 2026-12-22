"use client";

import UserGroupDetails from "@/app/(tenant)/modules/users/admin-main/ui/messagess/UserGroupDetails";

const SUPERVISOR_GROUP_ROLES = ["ADMIN", "TEACHER", "ACADEMIC_COACH"];

interface GroupDetailsProps {
  roomId: string;
  userId: string;
  authToken: string;
  onClose: () => void;
  onDeleteGroup: () => Promise<void>;
}

export default function GroupDetails({
  roomId,
  userId,
  authToken,
  onClose,
  onDeleteGroup,
}: GroupDetailsProps) {
  return (
    <UserGroupDetails
      roomId={roomId}
      source="TENANT"
      currentUserId={userId}
      currentUserRole="SUPERVISOR"
      authToken={authToken}
      compact
      allowedRoles={SUPERVISOR_GROUP_ROLES}
      onClose={onClose}
      onDeleteGroup={onDeleteGroup}
    />
  );
}
