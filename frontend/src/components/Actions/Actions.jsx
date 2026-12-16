import { Button, Group, Paper } from "@mantine/core";
import React from "react";
import { IoIosRefresh } from "react-icons/io";
import { IoCheckmark, IoSendOutline } from "react-icons/io5";

const Actions = ({ loading, form, open, downloadWordDocument, onSubmitForReview }) => {
  return (
    <Paper mt={20} p={20} shadow="xs" withBorder>
      <Group justify="flex-end">
        {/* reset button to reset the form to original state */}
        <Button
          c="gray"
          leftSection={<IoIosRefresh />}
          variant="outline"
          onClick={open}
        >
          Reset Form
        </Button>
        {/* submit button to submit and generate doc */}
        <Button
          loading={loading}
          leftSection={<IoCheckmark />}
          disabled={!form.getValues().internal && !form.getValues().external}
          type="submit"
          onClick={downloadWordDocument}
        >
          Download Document
        </Button>
        {/* upload the document to the review workflow */}
        <Button
          loading={loading}
          leftSection={<IoSendOutline />}
          color="dark"
          disabled={!form.getValues().internal && !form.getValues().external}
          onClick={onSubmitForReview}
        >
          Submit for Review
        </Button>
      </Group>
    </Paper>
  );
};

export default Actions;
