import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { NeuTooltip } from "../NeuTooltip";

it("preserves the control's own descriptions and adds the tooltip only while open", () => {
  render(
    <>
      <p id="origin">Research</p>
      <p id="scope">All sections</p>
      <NeuTooltip content="Ctrl+K">
        <button type="button" aria-describedby="origin scope">Search</button>
      </NeuTooltip>
    </>,
  );
  const button = screen.getByRole("button", { name: "Search" });
  expect(button).toHaveAttribute("aria-describedby", "origin scope");
  fireEvent.focus(button);
  const tooltip = screen.getByRole("tooltip");
  expect(button).toHaveAttribute("aria-describedby", "origin scope " + tooltip.id);
  expect(button).toHaveAccessibleDescription("Research All sections Ctrl+K");
  fireEvent.blur(button);
  expect(button).toHaveAttribute("aria-describedby", "origin scope");
  expect(button).toHaveAccessibleDescription("Research All sections");
});
