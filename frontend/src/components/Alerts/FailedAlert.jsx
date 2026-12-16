/*
 * Error message banner if any errors occur
 */
import { Alert } from "@mantine/core";
import { AiFillCloseCircle } from "react-icons/ai";

const FailedAlert = () => {
  return (
    <Alert
      mx={18}
      mb={10}
      variant="light"
      color="red"
      title="An error occurred"
      icon={<AiFillCloseCircle />}
    />
  );
};

export default FailedAlert;
