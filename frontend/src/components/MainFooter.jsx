import { Anchor, Box, Group, Text } from "@mantine/core";

const MainFooter = () => {
  return (
    <Box h={50} px={10} bg="dark" mt={20}>
      <Text c='white' mt={6} size="sm" ta="left" fw={600}>
        ITS Service Desk
      </Text>
      <Group justify="left">
        <Anchor
          c="blue"
          fw={600}
          size="sm"
          underline="always"
          href="https://support.college.example/"
          target="_blank"
        >
          support.college.example
        </Anchor>
      </Group>
    </Box>
  );
};

export default MainFooter;
