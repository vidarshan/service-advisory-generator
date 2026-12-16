import { Box, Button, Flex, List, Modal, Text } from "@mantine/core";

const ErrorPopup = ({ infoOpened, closeInfo, getErrorInfo }) => {
  return (
    <Modal
      size="md"
      opened={infoOpened}
      onClose={closeInfo}
      title="Errors Preventing Document Generation"
      withCloseButton={true}
      centered
    >
      <Text size="sm" mb={12}>
        Address the following errors before generating the document:
      </Text>
      <Box>
        <List size="sm" listStyleType="disc" withPadding>
          {getErrorInfo()}
        </List>
      </Box>
      <Flex justify="flex-end" mt={8}>
        <Button
          mr={4}
          color="dark"
          variant="outline"
          size="xs"
          onClick={closeInfo}
        >
          Cancel
        </Button>
        <Button
          size="xs"
          onClick={() => {
            closeInfo();
          }}
        >
          OK
        </Button>
      </Flex>
    </Modal>
  );
};

export default ErrorPopup;
