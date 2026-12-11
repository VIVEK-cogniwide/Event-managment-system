import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import Event from "./Event";

jest.mock("axios", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

test("submits event details as JSON", async () => {
  axios.post.mockResolvedValue({ data: {} });

  render(<Event />);

  fireEvent.change(screen.getByLabelText(/event name/i), {
    target: { value: "Community meetup" },
  });
  fireEvent.change(screen.getByLabelText(/description/i), {
    target: { value: "An evening to meet the community." },
  });
  fireEvent.change(screen.getByLabelText(/date/i), {
    target: { value: "2027-01-19" },
  });
  fireEvent.change(screen.getByLabelText(/time/i), {
    target: { value: "18:45" },
  });
  fireEvent.change(screen.getByLabelText(/location/i), {
    target: { value: "Main Hall" },
  });
  fireEvent.click(screen.getByRole("button", { name: /create event/i }));

  await waitFor(() => {
    expect(axios.post).toHaveBeenCalledWith(
      expect.stringMatching(/\/events-register$/),
      {
        eventName: "Community meetup",
        description: "An evening to meet the community.",
        eventDate: "2027-01-19",
        eventTime: "18:45",
        location: "Main Hall",
      }
    );
  });

  expect(
    await screen.findByText("Your event has been created successfully.")
  ).toBeInTheDocument();
});
