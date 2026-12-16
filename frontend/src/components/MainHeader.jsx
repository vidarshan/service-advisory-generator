import { Box, Text } from "@mantine/core";

const MainHeader = () => {
  return (
    <Box mb={10} p={8} bg="dark">
      <Text c='lime' size="xl" fw={800}>
        IT Services
      </Text>
      <Text c='lime'>Services Advisory</Text>
    </Box>
  );
};

export default MainHeader;
