import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ResumeJDForm } from "./ResumeJDForm";

describe("ResumeJDForm", () => {
  it("shows validation errors instead of submitting when fields are too short", async () => {
    const user = userEvent.setup();
    const onResult = jest.fn();
    const onStart = jest.fn();

    render(<ResumeJDForm onResult={onResult} onStart={onStart} />);

    await user.type(screen.getByLabelText("Resume text"), "too short");
    await user.type(screen.getByLabelText("Job description"), "also short");
    await user.click(screen.getByRole("button", { name: /analyze match/i }));

    expect(
      await screen.findByText(/resume looks too short/i)
    ).toBeInTheDocument();
    expect(onStart).not.toHaveBeenCalled();
  });

  it("calls onStart and fetches when both fields pass validation", async () => {
    const user = userEvent.setup();
    const onResult = jest.fn();
    const onStart = jest.fn();

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        scores: { overall: 50, keywordAlignment: 50, formattingReadability: 50, experienceAlignment: 50 },
        summary: "test summary",
        matchedKeywords: [],
        missingKeywords: [],
        sectionFindings: [],
        bulletRewrites: [],
      }),
    }) as jest.Mock;

    render(<ResumeJDForm onResult={onResult} onStart={onStart} />);

    await user.type(screen.getByLabelText("Resume text"), "a".repeat(150));
    await user.type(screen.getByLabelText("Job description"), "b".repeat(100));
    await user.click(screen.getByRole("button", { name: /analyze match/i }));

    expect(onStart).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(onResult).toHaveBeenCalledTimes(1));
  });
});
