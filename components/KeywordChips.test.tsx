import { render, screen } from "@testing-library/react";
import { KeywordChips } from "./KeywordChips";

describe("KeywordChips", () => {
  it("renders every matched and missing keyword", () => {
    render(<KeywordChips matched={["react", "css"]} missing={["graphql"]} />);

    expect(screen.getByText("react")).toBeInTheDocument();
    expect(screen.getByText("css")).toBeInTheDocument();
    expect(screen.getByText("graphql")).toBeInTheDocument();
  });

  it("shows counts in each column heading", () => {
    render(<KeywordChips matched={["react", "css"]} missing={["graphql"]} />);

    expect(screen.getByText("Matched keywords (2)")).toBeInTheDocument();
    expect(screen.getByText("Missing keywords (1)")).toBeInTheDocument();
  });

  it("shows a fallback message when there are no matched keywords", () => {
    render(<KeywordChips matched={[]} missing={["graphql"]} />);
    expect(screen.getByText("No overlap detected yet.")).toBeInTheDocument();
  });

  it("shows a fallback message when there are no missing keywords", () => {
    render(<KeywordChips matched={["react"]} missing={[]} />);
    expect(screen.getByText("Full coverage — nice work.")).toBeInTheDocument();
  });
});
