import { render, screen } from "@testing-library/react";
import { SectionAnalysis } from "./SectionAnalysis";

describe("SectionAnalysis", () => {
  it("renders a finding's title, detail, and status label", () => {
    render(
      <SectionAnalysis
        findings={[
          { title: "Experience", detail: "Section detected.", status: "strong" },
        ]}
      />
    );

    expect(screen.getByText("Experience")).toBeInTheDocument();
    expect(screen.getByText("Section detected.")).toBeInTheDocument();
    expect(screen.getByText("Strong")).toBeInTheDocument();
  });

  it("renders every finding passed in, in order", () => {
    render(
      <SectionAnalysis
        findings={[
          { title: "Education", detail: "Missing.", status: "weak" },
          { title: "Skills", detail: "Present.", status: "strong" },
        ]}
      />
    );

    const titles = screen.getAllByText(/Education|Skills/);
    expect(titles.map((el) => el.textContent)).toEqual(["Education", "Skills"]);
  });
});
