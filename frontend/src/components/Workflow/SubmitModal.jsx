import { Alert, Button, Group, Modal, Stack, Text, TextInput } from "@mantine/core";
import { useEffect, useState } from "react";

const SubmitModal = ({ opened, onClose, initialEmail, loading, error, onSubmit, filename }) => {
  const [email, setEmail] = useState(initialEmail);
  useEffect(() => setEmail(initialEmail), [initialEmail, opened]);

  return (
    <Modal opened={opened} onClose={onClose} title="Submit for review" centered>
      <Stack>
        <Text size="sm">
          The generated document is uploaded to the review workflow. You will get a confirmation email, and the
          reviewing teams are notified.
        </Text>
        <Text size="xs" c="dimmed" style={{ wordBreak: "break-all" }}>
          File: {filename}.docx
        </Text>
        <TextInput
          label="Author email"
          description="Demo mode - saved in this browser. Notifications and the final approval go here."
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
        />
        {error && <Alert color="red">{error}</Alert>}
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>Cancel</Button>
          <Button loading={loading} disabled={!email.includes("@")} onClick={() => onSubmit(email.trim())}>
            Submit
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export default SubmitModal;
