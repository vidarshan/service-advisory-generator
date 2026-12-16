import { Badge } from "@mantine/core";

export const STATUS = {
  IN_REVIEW: { label: "In review", color: "blue" },
  FINAL_CHECK: { label: "Final check", color: "orange" },
  APPROVED: { label: "Approved", color: "green" },
  REJECTED: { label: "Rejected", color: "red" },
};

const StatusBadge = ({ status }) => {
  const s = STATUS[status] || { label: status, color: "gray" };
  return <Badge color={s.color} variant="light">{s.label}</Badge>;
};

export default StatusBadge;
