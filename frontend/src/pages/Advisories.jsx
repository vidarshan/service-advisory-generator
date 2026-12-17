import { Badge, Card, Group, Loader, SegmentedControl, Table, Text, Title, Tooltip } from "@mantine/core";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { usePersona } from "../context/Persona";
import StatusBadge, { STATUS } from "../components/Workflow/StatusBadge";

const fmt = (iso) => (iso ? new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "-");

const Advisories = () => {
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { persona } = usePersona();

  useEffect(() => {
    api.get("/advisories").then((r) => setRows(r.data)).catch(() => setError("Could not load advisories."));
  }, []);

  // what does the current persona need to do?
  const needsAction = (a) =>
    (persona.team && a.status === "IN_REVIEW" && a.pending_teams.includes(persona.team)) ||
    (persona.key === "author" && a.status === "FINAL_CHECK" && a.author_email === persona.email.toLowerCase());

  const shown = (rows || []).filter((a) => filter === "ALL" || a.status === filter);

  return (
    <Card withBorder shadow="sm">
      <Group justify="space-between" mb="md">
        <Title order={3}>Advisories</Title>
        <SegmentedControl
          value={filter}
          onChange={setFilter}
          data={[{ value: "ALL", label: "All" }, ...Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label }))]}
        />
      </Group>
      {error && <Text c="red">{error}</Text>}
      {!rows && !error && <Loader />}
      {rows && (
        <Table highlightOnHover verticalSpacing="sm" data-tour="advisories-table">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Title</Table.Th><Table.Th>Type</Table.Th><Table.Th>Audience</Table.Th>
              <Table.Th>Status</Table.Th><Table.Th>Author</Table.Th><Table.Th>Review due</Table.Th><Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {shown.map((a) => (
              <Table.Tr key={a.id} style={{ cursor: "pointer" }} onClick={() => navigate(`/advisories/${a.id}`)}>
                <Table.Td fw={600}>{a.title}</Table.Td>
                <Table.Td>{a.service_type}</Table.Td>
                <Table.Td>{a.external ? "Employees + students" : "Employees"}</Table.Td>
                <Table.Td><StatusBadge status={a.status} /></Table.Td>
                <Table.Td>{a.author_email}</Table.Td>
                <Table.Td>{a.status === "IN_REVIEW" ? fmt(a.due_at) : "-"}</Table.Td>
                <Table.Td>{needsAction(a) && (
                  <Tooltip label="You are the next person who has to act on this advisory" withArrow>
                    <Badge color="lime" variant="filled">Needs your action</Badge>
                  </Tooltip>
                )}</Table.Td>
              </Table.Tr>
            ))}
            {shown.length === 0 && (
              <Table.Tr><Table.Td colSpan={7}><Text c="dimmed" ta="center">No advisories yet.</Text></Table.Td></Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      )}
    </Card>
  );
};

export default Advisories;
