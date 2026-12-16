import moment from "moment";

export const calculateDateDifference = (value) => {
  if (value[0] && value[1]) {
    const start = moment(value[0], "YYYY-MM-DD");
    const end = moment(value[1], "YYYY-MM-DD");
    return end?.diff(start, "days") + 1;
  }
};
