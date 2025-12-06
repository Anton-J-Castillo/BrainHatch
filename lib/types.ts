export type ApiResponse = {
  status: "success" | "error";

  message: string;
};

export type TimeSlot = {
  start: string;
  end: string;
};

export type Availability = {
  [key: string]: TimeSlot[];
};
