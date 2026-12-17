import { Card, Grid, Group, Loader, Stack, Text, Title, UnstyledButton } from "@mantine/core";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { usePersona } from "../context/Persona";

const fmt = (iso) => new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

// Simulated mailbox: shows the notification emails sent to the selected persona.
const Inbox = () => {
  const { persona } = usePersona();
  const [mails, setMails] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setMails(null); setSelected(null);
    api.get("/outbox", { params: { to: persona.email } }).then((r) => {
      setMails(r.data); setSelected(r.data[0] || null);
    });
  }, [persona.email]);

  return (
    <Stack>
      <div>
        <Title order={3}>Inbox</Title>
        <Text size="sm" c="dimmed">{persona.email}</Text>
      </div>
      {!mails && <Loader />}
      {mails && mails.length === 0 && <Text c="dimmed">No messages yet for this persona.</Text>}
      {mails && mails.length > 0 && (
        <Grid>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Card withBorder p={0} data-tour="inbox-list">
              {mails.map((m) => (
                <UnstyledButton key={m.id} w="100%" p="sm" onClick={() => setSelected(m)}
                                style={{ borderBottom: "1px solid #eee", background: selected?.id === m.id ? "#f4f8d8" : undefined }}>
                  <Text size="sm" fw={600} lineClamp={1}>{m.subject}</Text>
                  <Text size="xs" c="dimmed">{fmt(m.sent_at)}</Text>
                </UnstyledButton>
              ))}
            </Card>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 8 }}>
            {selected && (
              <Card withBorder data-tour="inbox-preview">
                <Group justify="space-between" mb="xs">
                  <Text fw={700}>{selected.subject}</Text>
                  {selected.advisory_id && <Link to={`/advisories/${selected.advisory_id}`}>Open advisory</Link>}
                </Group>
                <Text size="xs" c="dimmed" mb="xs">To: {selected.to_addr} - via {selected.via}</Text>
                {/* sandboxed: email HTML can never run scripts or navigate the app */}
                <iframe title="email" sandbox="" srcDoc={selected.body_html}
                        style={{ width: "100%", height: 320, border: "1px solid #eee" }} />
              </Card>
            )}
          </Grid.Col>
        </Grid>
      )}
    </Stack>
  );
};

export default Inbox;
