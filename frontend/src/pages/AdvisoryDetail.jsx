import {
  Alert, Anchor, Button, Card, Divider, FileInput, Grid, Group, Loader, Stack, Stepper, Text, Textarea, Timeline, Title,
} from "@mantine/core";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api, { apiUrl } from "../api";
import { usePersona } from "../context/Persona";
import StatusBadge from "../components/Workflow/StatusBadge";

const fmt = (iso) => (iso ? new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "-");
const activeStep = { IN_REVIEW: 1, FINAL_CHECK: 2, APPROVED: 3, REJECTED: 3 };

const AdvisoryDetail = () => {
  const { id } = useParams();
  const { persona } = usePersona();
  const [a, setA] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [comment, setComment] = useState("");
  const [file, setFile] = useState(null);

  const load = useCallback(() => {
    api.get(`/advisories/${id}`).then((r) => setA(r.data)).catch(() => setError("Advisory not found."));
  }, [id]);
  useEffect(load, [load]);

  // keep the page live while the workflow is still running (other people, or the guided scenario, may act)
  useEffect(() => {
    if (!a || a.status === "APPROVED" || a.status === "REJECTED") return undefined;
    const t = setInterval(() => api.get(`/advisories/${id}`).then((r) => setA(r.data)).catch(() => {}), 2500);
    return () => clearInterval(t);
  }, [a, id]);

  const act = async (fn) => {
    setBusy(true); setError(null);
    try {
      const { data } = await fn();
      setA(data); setComment(""); setFile(null);
    } catch (e) {
      setError(e?.response?.data?.detail || "Action failed.");
    } finally {
      setBusy(false);
    }
  };

  if (error && !a) return <Alert color="red">{error}</Alert>;
  if (!a) return <Loader />;

  const myReview = persona.team && a.reviews.find((r) => r.team === persona.team);
  const canReview = a.status === "IN_REVIEW" && myReview && !myReview.done;
  const canDecide = a.status === "FINAL_CHECK" && persona.key === "author" && persona.email.toLowerCase() === a.author_email;

  const submitReview = () => {
    const body = new FormData();
    body.append("team", persona.team);
    if (comment) body.append("comment", comment);
    if (file) body.append("file", file);
    return act(() => api.post(`/advisories/${id}/review`, body, { headers: { "Content-Type": "multipart/form-data" } }));
  };
  const decide = (verb) => act(() => api.post(`/advisories/${id}/${verb}`, { actor: persona.email, comment: comment || null }));

  return (
    <Stack>
      <Group justify="space-between">
        <div>
          <Title order={3}>{a.service_type}: {a.title}</Title>
          <Text size="sm" c="dimmed">#{a.id} - {a.filename} - author {a.author_email}</Text>
        </div>
        <StatusBadge status={a.status} />
      </Group>

      <Card withBorder data-tour="detail-stepper">
        <Stepper active={activeStep[a.status]} completedIcon={null} size="sm"
                 color={a.status === "REJECTED" ? "red" : "lime"}>
          <Stepper.Step label="Submitted" description={fmt(a.created_at)} />
          <Stepper.Step label="Team review" description={a.skip_approval ? "Skipped" : `Due ${fmt(a.due_at)}`} />
          <Stepper.Step label="Final check" description="Author" />
          <Stepper.Step label={a.status === "REJECTED" ? "Rejected" : "Approved"} description="Decision" />
        </Stepper>
      </Card>

      {error && <Alert color="red">{error}</Alert>}

      <Grid>
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Stack>
            {(canReview || canDecide) && (
              <Card withBorder shadow="sm" data-tour="detail-action">
                <Title order={5} mb="xs">{canReview ? `Review as ${myReview.name}` : "Final check"}</Title>
                <Text size="sm" c="dimmed" mb="xs">
                  {canReview
                    ? "Download the document, make edits with tracked changes, and optionally upload your reviewed copy."
                    : "Accept or reject the tracked changes in the latest version, then approve or reject the advisory."}
                </Text>
                <Textarea label="Comment (optional)" value={comment} onChange={(e) => setComment(e.currentTarget.value)} />
                {canReview && (
                  <FileInput mt="xs" label="Reviewed copy (.docx, optional)" accept=".docx" clearable
                             value={file} onChange={setFile} />
                )}
                <Group mt="sm">
                  {canReview && <Button loading={busy} onClick={submitReview}>Mark review complete</Button>}
                  {canDecide && (
                    <>
                      <Button color="green" loading={busy} onClick={() => decide("approve")}>Approve</Button>
                      <Button color="red" variant="outline" loading={busy} onClick={() => decide("reject")}>Reject</Button>
                    </>
                  )}
                </Group>
              </Card>
            )}

            <Card withBorder data-tour="detail-teams">
              <Title order={5} mb="xs">Reviewing teams</Title>
              {a.reviews.length === 0 && <Text size="sm" c="dimmed">Team review was skipped for this advisory.</Text>}
              {a.reviews.map((r) => (
                <Group key={r.team} justify="space-between" py={4}>
                  <Text size="sm" fw={600}>{r.name}</Text>
                  <Text size="sm" c={r.done ? "green" : "dimmed"}>
                    {r.done ? `Done ${fmt(r.done_at)}${r.comment ? ` - "${r.comment}"` : ""}` : "Pending"}
                  </Text>
                </Group>
              ))}
            </Card>

            <Card withBorder>
              <Title order={5} mb="xs">Document versions</Title>
              {a.versions.map((v) => (
                <Group key={v.n} justify="space-between" py={2}>
                  <Text size="sm">v{v.n} - {v.note} <Text span c="dimmed" size="xs">({v.uploaded_by}, {fmt(v.created_at)})</Text></Text>
                  <Anchor size="sm" href={apiUrl(`/advisories/${a.id}/download?version=${v.n}`)}>Download</Anchor>
                </Group>
              ))}
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 5 }}>
          <Card withBorder data-tour="detail-activity">
            <Title order={5} mb="sm">Activity</Title>
            <Divider mb="sm" />
            <Timeline active={a.events.length} bulletSize={14} lineWidth={2} color="lime">
              {a.events.map((e) => (
                <Timeline.Item key={e.id} title={e.message}>
                  <Text size="xs" c="dimmed">{e.actor} - {fmt(e.at)}</Text>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
};

export default AdvisoryDetail;
