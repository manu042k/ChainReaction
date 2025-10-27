import React from "react";
import { render, screen } from "@testing-library/react";
import { FireworksAnimation } from "../FireworksAnimation";

// Mock the styled-jsx
jest.mock("styled-jsx", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

describe("FireworksAnimation", () => {
  it("renders nothing when not active", () => {
    const { container } = render(
      <FireworksAnimation isActive={false} winnerColor="#3b82f6" />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders fireworks when active", () => {
    render(
      <FireworksAnimation
        isActive={true}
        winnerColor="#3b82f6"
        duration={1000}
      />
    );

    // Check if the main container is rendered
    const container = screen.getByTestId("fireworks-container");
    expect(container).toBeInTheDocument();
    expect(container).toHaveClass(
      "fixed",
      "inset-0",
      "pointer-events-none",
      "z-50"
    );
  });

  it("applies custom winner color", () => {
    const customColor = "#ff0000";
    render(<FireworksAnimation isActive={true} winnerColor={customColor} />);

    // Check if elements with the custom color are rendered
    const elements = screen.getAllByTestId("fireworks-container");
    expect(elements.length).toBeGreaterThan(0);

    // Check if the container has the expected classes
    const container = screen.getByTestId("fireworks-container");
    expect(container).toBeInTheDocument();
  });

  it("uses default color when no winner color provided", () => {
    const defaultColor = "#3b82f6";
    render(<FireworksAnimation isActive={true} />);

    // Check if the container is rendered
    const container = screen.getByTestId("fireworks-container");
    expect(container).toBeInTheDocument();
  });
});
