import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import FormWorkspace from "../components/FormWorkspace";
import { useAuth } from "../context/AuthContext";
import {
  createForm,
  createSubmission,
  getDraftsByOwner,
  publishForm,
  updateForm,
} from "../api/db";

const mockNavigate = jest.fn();

jest.mock("../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("../api/db", () => ({
  createForm: jest.fn(),
  createSubmission: jest.fn(),
  getDraftsByOwner: jest.fn(),
  publishForm: jest.fn(),
  updateForm: jest.fn(),
}));


jest.mock("../components/FieldPalette", () => ({ onAddField }) => (
  <button type="button" onClick={() => onAddField("text")}>
    Add Text Field
  </button>
));

jest.mock("../components/FormCanvas", () => ({ fields, onSelectField, onDeleteField }) => (
  <div>
    <span>Canvas fields: {fields.length}</span>
    {fields.map((f) => (
      <div key={f.id}>
        <button type="button" onClick={() => onSelectField(f.id)}>
          Select {f.label}
        </button>
        <button type="button" onClick={() => onDeleteField(f.id)}>
          Delete {f.label}
        </button>
      </div>
    ))}
  </div>
));

jest.mock("../components/FieldEditor", () => ({ selectedField, onUpdateField }) =>
  selectedField ? (
    <button
      type="button"
      onClick={() => onUpdateField(selectedField.id, { label: "Updated Label" })}
    >
      Rename Selected
    </button>
  ) : null
);

jest.mock("../components/FormToolbar", () => ({ onImportSchema }) => (
  <button
    type="button"
    onClick={() =>
      onImportSchema({
        title: "Imported Form",
        description: "From JSON",
        fields: [{ id: "f1", type: "text", label: "Name", options: [] }],
        values: { f1: "Ada" },
      })
    }
  >
    Import Schema
  </button>
));

describe("FormWorkspace", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getDraftsByOwner.mockResolvedValue([]);
    useAuth.mockReturnValue({
      user: { id: "u1", name: "Dev", email: "dev@example.com" },
    });
  });

  test("loads drafts on mount for authenticated user", async () => {
    getDraftsByOwner.mockResolvedValueOnce([
      { id: "d1", title: "Draft One", fields: [{ id: "1" }] },
    ]);

    render(
      <MemoryRouter>
        <FormWorkspace />
      </MemoryRouter>
    );

    expect(await screen.findByText("Draft One")).toBeInTheDocument();
    expect(getDraftsByOwner).toHaveBeenCalledTimes(1);
    expect(getDraftsByOwner).toHaveBeenCalledWith("u1");
  });

  test("blocks saving draft when user is not signed in", async () => {
    const user = userEvent.setup();
    useAuth.mockReturnValue({ user: null });

    render(
      <MemoryRouter>
        <FormWorkspace />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /save draft/i }));

    expect(await screen.findByText("Sign in to save a form")).toBeInTheDocument();
    expect(createForm).not.toHaveBeenCalled();
  });

  test("adds, selects, renames, and deletes a field in build mode", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <FormWorkspace />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /add text field/i }));
    expect(screen.getByText("Canvas fields: 1")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /select new text field/i }));
    await user.click(screen.getByRole("button", { name: /rename selected/i }));
    expect(screen.getByRole("button", { name: /select updated label/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /delete updated label/i }));
    expect(screen.getByText("Canvas fields: 0")).toBeInTheDocument();
  });

  test("creates a new draft on first Save Draft and refreshes drafts", async () => {
    const user = userEvent.setup();
    createForm.mockResolvedValueOnce({
      id: "form-1",
      title: "My Form",
      description: "",
      fields: [],
      status: "draft",
      version: 1,
    });
    getDraftsByOwner
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: "form-1", title: "My Form", fields: [] }]);

    render(
      <MemoryRouter>
        <FormWorkspace />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText("Form heading / title"), "  My Form  ");
    await user.click(screen.getByRole("button", { name: /save draft/i }));

    expect(createForm).toHaveBeenCalledWith({
      ownerId: "u1",
      title: "My Form",
      description: "",
      fields: [],
    });
    expect(await screen.findByText("Draft saved")).toBeInTheDocument();
  });

  test("skips updateForm when there are no unsaved changes", async () => {
    const user = userEvent.setup();
    const existingDraft = {
      id: "d1",
      title: "Saved Draft",
      description: "",
      fields: [],
      status: "draft",
      version: 1,
    };
    getDraftsByOwner.mockResolvedValueOnce([existingDraft]);

    render(
      <MemoryRouter>
        <FormWorkspace />
      </MemoryRouter>
    );

    await user.click(await screen.findByRole("button", { name: /open draft/i }));
    await user.click(screen.getByRole("button", { name: /save draft/i }));

    expect(await screen.findByText("No changes to save")).toBeInTheDocument();
    expect(updateForm).not.toHaveBeenCalled();
  });

  test("publishes form, resets activeForm, and navigates to /published", async () => {
    const user = userEvent.setup();
    createForm.mockResolvedValueOnce({
      id: "d-new",
      title: "Untitled Form",
      description: "",
      fields: [],
      status: "draft",
      version: 1,
    });
    publishForm.mockResolvedValueOnce({ id: "p-1", version: 1 });

    render(
      <MemoryRouter>
        <FormWorkspace />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /publish/i }));

    await waitFor(() => {
      expect(publishForm).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith("/published");
    });
  });

  test("submits live preview form and records submission when activeForm exists", async () => {
    const user = userEvent.setup();
    const draftWithOwner = {
      id: "f1",
      ownerId: "u1",
      title: "Survey",
      description: "",
      status: "draft",
      version: 1,
      fields: [{ id: "q1", type: "text", label: "Name", placeholder: "", options: [] }],
    };
    getDraftsByOwner.mockResolvedValueOnce([draftWithOwner]);
    createSubmission.mockResolvedValueOnce({ id: "s1" });

    const { container } = render(
      <MemoryRouter>
        <FormWorkspace />
      </MemoryRouter>
    );

    await user.click(await screen.findByRole("button", { name: /open draft/i }));
    await user.click(screen.getByRole("button", { name: /live form preview/i }));

    const liveForm = container.querySelector("form");
    await user.type(within(liveForm).getByRole("textbox"), "Bharath");
    await user.click(screen.getByRole("button", { name: /submit form/i }));

    await waitFor(() => {
      expect(createSubmission).toHaveBeenCalledWith(
        expect.objectContaining({
          form: draftWithOwner,
          answers: { q1: "Bharath" },
          submittedByUserId: "u1",
        })
      );
    });
    expect(await screen.findByText(/"value": "Bharath"/)).toBeInTheDocument();
  });
});