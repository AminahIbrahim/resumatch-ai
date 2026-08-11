import { render, screen } from "@testing-library/react";
import { ScoreGauge } from "./ScoreGauge";

describe("ScoreGauge", () => {
  it("renders the clamped score value visually", () => {
    render(<ScoreGauge label="Overall match" value={72} />);
    expect(screen.getByText("72")).toBeInTheDocument();
  });

  it("clamps values above 100 down to 100", () => {
    render(<ScoreGauge label="Overall match" value={150} />);
    expect(screen.getByText("100")).toBeInTheDocument();
  });

  it("clamps negative values up to 0", () => {
    render(<ScoreGauge label="Overall match" value={-20} />);
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("exposes an accessible name combining the label and value", () => {
    render(<ScoreGauge label="Keyword alignment" value={45} />);
    expect(
      screen.getByRole("img", { name: "Keyword alignment: 45 out of 100" })
    ).toBeInTheDocument();
  });
});
