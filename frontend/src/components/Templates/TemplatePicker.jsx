import {
  ActionIcon,
  Card,
  Flex,
  Grid,
  Loader,
  Popover,
  SegmentedControl,
  Select,
  Text,
} from "@mantine/core";
import api from "../../api";
import { useEffect, useState } from "react";
import { IoMdAlarm } from "react-icons/io";

import { IoAppsOutline, IoInformationCircleOutline } from "react-icons/io5";

const TemplatePicker = ({
  form,
  value,
  setRichTextKey,
  selection,
  setSelection,
  setValue,
}) => {
  const [templates, setTemplates] = useState({});
  const [loading, setLoading] = useState(false);

  const [options, setOptions] = useState([
    { group: "New Requests", items: ["Select"] },
    {
      group: "Pre-made Templates",
      items: [],
    },
  ]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/templates`, {});
      const data = response?.data || {};
      const sortedKeys = Object.keys(data).sort((a, b) => a.localeCompare(b));

      setTemplates(data);
      setOptions((prev) => {
        const newOptions = [...prev];
        newOptions[1] = {
          ...newOptions[1],
          items: sortedKeys,
        };
        return newOptions;
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleOnSelectTemplate = (value) => {
    setSelection(value);
    const template = templates[value] || {};
    if (value === "Default") {
      form.reset();
    } else {
      form.reset();
      const templateFields = Object.keys(template);
      templateFields.map((field) => {
        form.setFieldValue(field, template[field]);
      });
    }
    setRichTextKey((prev) => prev + 1);
  };

  useEffect(() => {
    loadTemplates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card shadow="sm" mb={20} withBorder data-tour="form-card">
      <Grid>
        <Grid.Col span={{ xs: 6, sm: 4, md: 3, lg: 3, xl: 3 }}>
          <Select
            allowDeselect={false}
            maxDropdownHeight={320}
            value={form.values.reviewPeriod}
            onChange={(val) => form.setFieldValue("reviewPeriod", val)}
            leftSection={<IoMdAlarm />}
            data={[
              { value: "next day", label: "Next Day" },
              { value: "same day", label: "Same Day" },
            ]}
            limit={10}
            size="sm"
            label={
              <Flex align="center" gap={2}>
                Review Period
                <Popover width={450} position="bottom" withArrow shadow="xl">
                  <Popover.Target>
                    <ActionIcon color="dark" variant="transparent">
                      <IoInformationCircleOutline />
                    </ActionIcon>
                  </Popover.Target>
                  <Popover.Dropdown bg="#080838">
                    <Text fw={500} c="white" size="xs">
                      The review period determines how much review/edit time is
                      available for reviewers. The final approval email will not
                      be sent until all reviewing Teams have confirmed they're
                      finished review/editing.<div></div>
                      Next day: Noon the next working day (skips Sat/Sun and
                      Stat holidays)<div></div>
                      Same day: Confirmation emails are sent 30 minutes after
                      the workflow starts
                    </Text>
                  </Popover.Dropdown>
                </Popover>
              </Flex>
            }
          />
        </Grid.Col>
        <Grid.Col span={{ xs: 6, sm: 4, md: 6, lg: 6, xl: 6 }}>
          <Flex direction="row" justify="center">
            <Flex direction="column" gap={2}>
              <Flex justify="center">
                <Text ta="center" fw={500} size="sm">
                  Communication Type
                </Text>
              </Flex>
              <SegmentedControl
                transitionDuration={400}
                size="md"
                value={value}
                onChange={setValue}
                color="lime"
                data={[
                  {
                    label: "Employee",
                    value: "internal",
                  },
                  {
                    label: "Student",
                    value: "external",
                  },
                ]}
              />
            </Flex>
          </Flex>
        </Grid.Col>
        <Grid.Col span={{ xs: 4, sm: 4, md: 3, lg: 3, xl: 3 }}>
          {loading ? (
            <Loader size="xs" color="blue" />
          ) : (
            <Select
              maxDropdownHeight={320}
              value={selection}
              leftSection={<IoAppsOutline />}
              data={options}
              limit={10}
              size="sm"
              label={
                <Flex align="center" gap={2}>
                  Template
                  <Popover width={200} position="bottom" withArrow shadow="xl">
                    <Popover.Target>
                      <ActionIcon color="dark" variant="transparent">
                        <IoInformationCircleOutline />
                      </ActionIcon>
                    </Popover.Target>
                    <Popover.Dropdown bg="#080838">
                      <Text fw={500} c="white" size="xs">
                        Pre-written SAs for easier editing. Contact Service Desk
                        to add a template.
                      </Text>
                    </Popover.Dropdown>
                  </Popover>
                </Flex>
              }
              onChange={handleOnSelectTemplate}
              allowDeselect={false}
            />
          )}
        </Grid.Col>
      </Grid>
    </Card>
  );
};

export default TemplatePicker;
