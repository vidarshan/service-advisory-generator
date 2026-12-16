import moment from "moment";

export const formatDate = (date) => {
  // if no date selected
  if (!date || (date[0] === null && date[1] === null)) {
    return "";
  }

  const start = moment(date[0], "YYYY-MM-DD");
  const end = moment(date[1], "YYYY-MM-DD");

  // one day
  if (start.isSame(end, "day")) {
    return start.format("dddd, MMMM D");
  }
  // day range
  else {
    return `${start.format("dddd, MMMM D")} to ${end.format("dddd, MMMM D")}`;
  }
};
