import {
  TextInput,
  Text,
  Box,
  Table,
  Card,
  Flex,
  Textarea,
  Grid,
  Switch,
  Checkbox,
  Button,
  Popover,
  ActionIcon,
  MultiSelect,
} from "@mantine/core";

import { DatePickerInput, TimePicker } from "@mantine/dates";
import {
  IoCalendarNumberOutline,
  IoCogOutline,
  IoPeopleOutline,
  IoCopyOutline,
  IoInformationCircleOutline,
  IoCheckmarkOutline,
} from "react-icons/io5";
import RichText from "../Inputs/RichText";
import { useRef, useState } from "react";
import { FaRegClock } from "react-icons/fa6";
import isRichTextEmpty from "../../utilities/isRichTextEmpty";
const DetailsBox = ({ form, setKey, richTextKey }) => {
  const [copyText, setCopyText] = useState("Copy to Student Communications");
  const inputRef = useRef < HTMLInputElement > null;
  const error = form.errors.startDate;

  const onCopyToExternal = () => {
    if (!isRichTextEmpty(form.values.internalDescription)) {
      if (!form.values.external) {
        form.setFieldValue("external", true);
      }
      form.setFieldValue("externalTitle", form.values.internalTitle);
      form.setFieldValue("copyToExternalDescription", true);
      form.setFieldValue(
        "externalDescription",
        form.values.internalDescription
      );
      setKey((prev) => prev + 1);
      onRevertText("Copied");
    } else {
      onRevertText("Nothing to copy yet!");
    }
    setTimeout(() => onRevertText("Copy to Student Communications"), 3000);
  };

  const onRevertText = (str) => {
    setCopyText(str);
  };

  return (
    <Card shadow="xs" p={0} mt={0} withBorder>
      <Card p={0}>
        <Table cellSpacing={8} withRowBorders withColumnBorders>
          <Table.Tbody>
            <Table.Tr>
              <Table.Td w={300}>
                <Flex w="100%" align="center">
                  <Text size="sm">Application / Service Impacted</Text>
                </Flex>
              </Table.Td>
              <Table.Td>
                <TextInput
                  placeholder="Example: LearnHub, Wifi, etc..."
                  leftSection={<IoCogOutline />}
                  size="sm"
                  key={form.key("serviceImpacted")}
                  {...form.getInputProps("serviceImpacted")}
                  disabled={!form.values.includeServiceImpacted}
                  styles={{
                    input: {
                      "&[data-disabled]": {
                        backgroundColor: "#f1f3f5",
                      },
                    },
                  }}
                />
              </Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td w={300}>
                <Flex w="100%" align="center">
                  <Text size="sm">Clients Impacted</Text>
                </Flex>
              </Table.Td>
              <Table.Td>
                <MultiSelect
                  leftSection={<IoPeopleOutline />}
                  size="sm"
                  placeholder="Example: Students, Employees"
                  data={["Employees", "Students"]}
                  key={form.key("clientsImpacted")}
                  {...form.getInputProps("clientsImpacted")}
                  disabled={!form.values.includeClientsImpacted}
                  vars={{
                    input: {
                      "--mantine-color-disabled-color": "white",
                    },
                  }}
                  withAsterisk
                />
              </Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td w={300}>
                <Flex w="100%" align="center">
                  <Text size="sm">Description</Text>
                </Flex>
              </Table.Td>
              <Table.Td>
                <Flex justify="flex-end"></Flex>
                <Box pos="relative">
                  <RichText
                    form={form}
                    key={richTextKey}
                    fieldName="internalDescription"
                    placeholder="Enter the description"
                    editable={form.values.includeInternalDescription}
                    ref={inputRef}
                  />
                </Box>
                <Flex
                  justify="flex-end"
                  style={{ height: "48px" }}
                  align="center"
                >
                  <Popover withArrow>
                    <Popover.Target>
                      <ActionIcon color="dark" variant="transparent">
                        <IoInformationCircleOutline />
                      </ActionIcon>
                    </Popover.Target>
                    <Popover.Dropdown bg="#080838">
                      <Text fw={500} c="white" size="xs">
                        Copies the current internal title/description <br></br>{" "}
                        to student communications below <br></br> and enables
                        external communications.<br></br> Any changes made after
                        are not copied.
                      </Text>
                    </Popover.Dropdown>
                  </Popover>
                  <Button
                    size="xs"
                    variant={
                      copyText === "Copy to Student Communications"
                        ? "filled"
                        : "outline"
                    }
                    leftSection={
                      copyText === "Copy to Student Communications" ? (
                        <IoCopyOutline />
                      ) : (
                        <IoCheckmarkOutline />
                      )
                    }
                    onClick={onCopyToExternal}
                  >
                    {copyText}
                  </Button>
                </Flex>
              </Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Td w={300}>
                <Flex w="100%" align="center">
                  <Text size="sm">Start / End Date and Time</Text>
                  <Switch
                    pl={60}
                    checked
                    radius="xl"
                    size="xs"
                    key={form.key("includeDate")}
                    {...form.getInputProps("includeDate", { type: "checkbox" })}
                    onChange={(val) => {
                      form
                        .getInputProps("includeDate", { type: "checkbox" })
                        .onChange(val);
                    }}
                  ></Switch>
                </Flex>
              </Table.Td>
              <Table.Td>
                <Grid>
                  <Grid.Col span={{ xs: 12, sm: 12, md: 6, lg: 3, xl: 3 }}>
                    <DatePickerInput
                      type="default"
                      label={
                        <>
                          <Popover
                            width={200}
                            withArrow
                            radius="md"
                            shadow="xl"
                            position="top"
                          >
                            <Popover.Target>
                              <Flex align="center">
                                Start date
                                <ActionIcon color="dark" variant="transparent">
                                  <IoInformationCircleOutline />
                                </ActionIcon>
                              </Flex>
                            </Popover.Target>
                            <Popover.Dropdown bg="#080838">
                              <Text fw={500} c="white" size="xs">
                                Pick a start date in the first field and an end
                                date in the second. For a single day, just pick
                                the start date.
                              </Text>
                            </Popover.Dropdown>
                          </Popover>
                        </>
                      }
                      placeholder="MM DD, YYYY"
                      leftSection={<IoCalendarNumberOutline />}
                      key={form.key("startDate")}
                      {...form.getInputProps("startDate", {
                        type: "date",
                      })}
                      minDate={new Date()}
                      maxDate={form.values.endDate ?? undefined}
                      disabled={
                        form.values.includeOptionalDescription ||
                        !form.values.includeDate
                      }
                      clearable
                      error={error}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ xs: 12, sm: 12, md: 6, lg: 3, xl: 3 }}>
                    <DatePickerInput
                      mt={6}
                      type="default"
                      label="End date"
                      placeholder="MM DD, YYYY"
                      leftSection={<IoCalendarNumberOutline />}
                      key={form.key("endDate")}
                      {...form.getInputProps("endDate", {
                        type: "date",
                      })}
                      minDate={form.values.startDate ?? new Date()}
                      disabled={
                        form.values.includeOptionalDescription ||
                        !form.values.includeDate
                      }
                      clearable
                    />
                  </Grid.Col>
                  <Grid.Col span={{ xs: 12, sm: 12, md: 6, lg: 3, xl: 3 }}>
                    <TimePicker
                      withDropdown
                      mt={6}
                      maxDropdownContentHeight={334}
                      minutesStep={15}
                      format="12h"
                      label="Start time"
                      key={form.key("startTime")}
                      {...form.getInputProps("startTime")}
                      disabled={
                        form.values.includeOptionalDescription ||
                        !form.values.includeDate
                      }
                      leftSection={<FaRegClock />}
                      clearable
                    />
                  </Grid.Col>
                  <Grid.Col span={{ xs: 12, sm: 12, md: 6, lg: 3, xl: 3 }}>
                    <TimePicker
                      withDropdown
                      maxDropdownContentHeight={334}
                      minutesStep={15}
                      mt={6}
                      format="12h"
                      label="End time"
                      key={form.key("endTime")}
                      {...form.getInputProps("endTime")}
                      disabled={
                        form.values.includeOptionalDescription ||
                        !form.values.includeDate
                      }
                      leftSection={<FaRegClock />}
                      clearable
                    />
                  </Grid.Col>
                </Grid>
                <Box mt={10}>
                  <Checkbox
                    size="xs"
                    label="Use a comment instead of a date"
                    disabled={!form.values.includeDate}
                    key={form.key("includeOptionalDescription")}
                    {...form.getInputProps("includeOptionalDescription")}
                    onChange={(event) => {
                      const checked = event.currentTarget.checked;
                      form.setFieldValue("includeOptionalDescription", checked);
                      if (!checked)
                        form.setFieldValue("optionalDescription", "");
                    }}
                  />
                  {form.values.includeOptionalDescription && (
                    <Textarea
                      mt={10}
                      disabled={!form.values.includeDate}
                      placeholder="Example: no ETA available at this time"
                      key={form.key("optionalDescription")}
                      {...form.getInputProps("optionalDescription")}
                    />
                  )}
                </Box>
              </Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Card>
    </Card>
  );
};

export default DetailsBox;
