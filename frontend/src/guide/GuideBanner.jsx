import { Button, CloseButton, Group, Paper, Progress, Text } from "@mantine/core";

// Bottom bar: shows scenario progress (with Stop) or a short message.
const GuideBanner = ({ banner, onStop, onClose }) => {
  if (!banner) return null;
  const isProgress = banner.kind === "progress";
  return (
    <Paper
      shadow="xl"
      withBorder
      p="sm"
      radius="md"
      style={{ position: "fixed", bottom: 16, left: "50%", transform: "translateX(-50%)", zIndex: 400, width: "min(640px, 92vw)" }}
    >
      <Group justify="space-between" wrap="nowrap">
        <div style={{ flex: 1 }}>
          <Text size="sm" fw={600} c={banner.kind === "error" ? "red" : undefined}>
            {isProgress ? `Guided scenario - step ${banner.step} of ${banner.total}` : banner.text}
          </Text>
          {isProgress && (
            <>
              <Text size="sm">{banner.text}</Text>
              <Progress mt={6} size="xs" value={(banner.step / banner.total) * 100} />
            </>
          )}
        </div>
        {isProgress ? (
          <Button size="xs" color="red" variant="light" onClick={onStop}>Stop</Button>
        ) : (
          <CloseButton onClick={onClose} aria-label="Dismiss" />
        )}
      </Group>
    </Paper>
  );
};

export default GuideBanner;
