import { Badge, Tooltip } from "@mantine/core";

export const STATUS = {
  IN_REVIEW: { label: "In review", color: "blue", help: "Reviewing teams are checking the document" },
  FINAL_CHECK: { label: "Final check", color: "orange", help: "All teams are done - the author accepts changes and decides" },
  APPROVED: { label: "Approved", color: "green", help: "Approved - distribution lists have been notified" },
  REJECTED: { label: "Rejected", color: "red", help: "The author rejected the advisory - nothing was sent" },
};

const StatusBadge = ({ status }) => {
  const s = STATUS[status] || { label: status, color: "gray" };
  return (
    <Tooltip label={s.help} disabled={!s.help} withArrow multiline w={240}>
      <Badge color={s.color} variant="light">{s.label}</Badge>
    </Tooltip>
  );
};

export default StatusBadge;
