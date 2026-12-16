/*
 * Header component
 */
import { Box, Flex, Text } from "@mantine/core";

const Header = () => {
  return (
    <Flex mb={0} p={8} bg="lime" align="center" justify="space-between">
      <Box>
        <Text size="xl" fw={800}>
          IT Services
        </Text>
        <Text>Information Technology Services</Text>
      </Box>
    </Flex>
  );
};

export default Header;
