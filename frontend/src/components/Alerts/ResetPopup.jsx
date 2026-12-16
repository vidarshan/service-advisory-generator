import { Button, Flex, Modal, Text } from "@mantine/core";
import React from "react";

const ResetPopup = ({
  opened,
  close,
  setDocumentError,
  form,
  setSelection,
  setRichTextKey,
}) => {
  return (
    <Modal
      size="sm"
      opened={opened}
      onClose={close}
      title="Reset form"
      withCloseButton={true}
      centered
    >
      <Text size="sm" mb={12}>
        Resetting the form will cause all fields to be cleared. Do you wish to
        continue?
      </Text>

      <Flex justify="flex-end" mt={8}>
        <Button mr={4} color="dark" variant="outline" size="xs" onClick={close}>
          No
        </Button>
        <Button
          size="xs"
          onClick={() => {
            setDocumentError(false);
            form.reset();
            form.setFieldValue("internalDescription", "");
            setSelection("Select");
            setRichTextKey((prev) => prev + 1);
            close();
          }}
        >
          Yes
        </Button>
      </Flex>
    </Modal>
  );
};

export default ResetPopup;
