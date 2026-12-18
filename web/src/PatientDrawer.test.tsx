import { expect, it, vi } from "vitest";
import { MantineProvider } from "@mantine/core";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import PatientDrawer from "./PatientDrawer";
it("keeps a draft after validation and network failures", async () => {
  vi.stubGlobal("matchMedia", () => ({
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <MantineProvider env="test">
          <PatientDrawer close={vi.fn()} />
        </MantineProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
  const submit = screen.getByText("Save patient");
  fireEvent.click(submit);
  expect(screen.getByText("Enter a name.")).toBeTruthy();
  fireEvent.change(screen.getByLabelText(/Full name/), {
    target: { value: "Test Patient" },
  });
  fireEvent.change(screen.getByLabelText(/Date of birth/), {
    target: { value: "1980-01-02" },
  });
  fireEvent.click(submit);
  expect(await screen.findByText(/Connection lost/)).toBeTruthy();
  expect(screen.getByDisplayValue("Test Patient")).toBeTruthy();
  expect(fetch).toHaveBeenCalledWith(
    "/api/patients",
    expect.objectContaining({ body: expect.stringContaining('"visit":null') }),
  );

  vi.unstubAllGlobals();
});
