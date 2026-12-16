import { Flex, Paper, Text } from "@mantine/core";
import React from "react";
import { FaCircle } from "react-icons/fa6";

const TypeSelected = ({ form }) => {
  return (
    <Paper py={2} px={10} shadow="0" withBorder>
      <Flex my={6} direction="row" justify="right" gap="xl">
        <Flex align="center" gap="xs">
          <FaCircle
            size={14}
            style={{ color: form.values.internal ? "#86E586" : "#F97575" }}
          />
          <Text c="gray" size="sm" fw={500}>
            Employee
          </Text>
        </Flex>
        <Flex align="center" gap="xs">
          <FaCircle
            size={14}
            style={{ color: form.values.external ? "#86E586" : "#F97575" }}
          />
          <Text c="gray" size="sm" fw={500}>
            Student
          </Text>
        </Flex>
      </Flex>
    </Paper>
  );
};

export default TypeSelected;
