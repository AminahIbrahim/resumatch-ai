import { render, screen } from "@testing-library/react";
import { BulletRewrites } from "./BulletRewrites";

describe("BulletRewrites", () => {
  it("shows a fallback message when there are no items", () => {
    render(<BulletRewrites items={[]} />);
    expect(
      screen.getByText(/No bullet lines detected in the resume/i)
    ).toBeInTheDocument();
  });

  it("renders original and rewritten text for each item", () => {
    render(
      <BulletRewrites
        items={[
          {
            section: "Experience",
            original: "Built dashboards",
            rewritten: "Built dashboards using React and TypeScript.",
            keywordsInjected: ["react", "typescript"],
          },
        ]}
      />
    );

    expect(screen.getByText("Built dashboards")).toBeInTheDocument();
    expect(
      screen.getByText("Built dashboards using React and TypeScript.")
    ).toBeInTheDocument();
    expect(screen.getByText("+ react")).toBeInTheDocument();
    expect(screen.getByText("+ typescript")).toBeInTheDocument();
  });
});
