/*
 * Success message banner for any successful operations
 * Not used.
 */
import { Alert } from "@mantine/core";
import { IoIosCloudDownload } from "react-icons/io";

const SuccessAlert = () => {
  return (
    <Alert
      m={18}
      variant="light"
      color="green"
      title="Document Generated Successfully"
      icon={<IoIosCloudDownload />}
    />
  );
};

export default SuccessAlert;
