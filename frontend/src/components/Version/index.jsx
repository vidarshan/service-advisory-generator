import { Text } from "@mantine/core";
import React from "react";

const Version = ({ currentVersion }) => {
  return (
    <Text size="xs"  fw={400} c="gray" ta="start" mt={10}>
      v{currentVersion}
    </Text>
  );
};

export default Version;
