import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { Login } from "../components/Login";
import { useAuth } from "../context/AuthContext";

jest.mock("../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));
describe("Login page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({
      login: jest.fn(),
      signup: jest.fn(),
    });
  });

  test("shows validation errors on empty login submit and does not call login", async () => {
    const user = userEvent.setup();
    const { login } = useAuth();

    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.click(container.querySelector('button[type="submit"]'));
    expect(await screen.findByText("Email is required.")).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  test("submits valid login credentials and calls login once", async () => {
    const { login } = useAuth();
    const user = userEvent.setup();
    login.mockResolvedValueOnce(undefined);

    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText("you@example.com"), "dev@example.com");
    await user.type(screen.getByPlaceholderText("••••••••"), "Secret123!");
    await user.click(container.querySelector('button[type="submit"]'));

    expect(login).toHaveBeenCalledTimes(1);
    expect(login).toHaveBeenCalledWith({
      email: "dev@example.com",
      password: "Secret123!",
    });
  });

  test("shows an error message when login fails", async () => {
    const user = userEvent.setup();
    const { login } = useAuth();
    login.mockRejectedValueOnce(new Error("Invalid credentials"));

    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText("you@example.com"), "dev@example.com");
    await user.type(screen.getByPlaceholderText("••••••••"), "WrongPass!");
    await user.click(container.querySelector('button[type="submit"]'));

    expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();
    expect(login).toHaveBeenCalledTimes(1);
  });

  test("switches to sign up mode when clicking the sign up toggle", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /sign up/i }));

    expect(screen.getByText(/create an account/i)).toBeInTheDocument();
  });
  test("clears error and hides signup fields when switching modes", async () => {
    const user = userEvent.setup();
    const { login } = useAuth();
    login.mockRejectedValueOnce(new Error("Invalid credentials"));

    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText("you@example.com"), "dev@example.com");
    await user.type(screen.getByPlaceholderText("••••••••"), "WrongPass!");
    await user.click(container.querySelector('button[type="submit"]'));
    expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /sign up/i }));
    expect(screen.queryByText(/invalid credentials/i)).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText("Your full name")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^login$/i }));
    expect(screen.queryByPlaceholderText("Your full name")).not.toBeInTheDocument();
});
test("submits signup when confirm password matches password", async () => {
  const user = userEvent.setup();
  const { signup } = useAuth();
  signup.mockResolvedValueOnce(undefined);

  const { container } = render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

  await user.click(screen.getByRole("button", { name: /sign up/i }));
  await user.type(screen.getByPlaceholderText("Your full name"), "Jane Doe");
  await user.type(screen.getByPlaceholderText("you@example.com"), "jane@example.com");

  const [passwordInput, confirmPasswordInput] = screen.getAllByPlaceholderText("••••••••");
  await user.type(passwordInput, "Secret123!");
  await user.type(confirmPasswordInput, "Secret123!");

  await user.click(container.querySelector('button[type="submit"]'));

  expect(screen.queryByText("Passwords do not match.")).not.toBeInTheDocument();
  expect(signup).toHaveBeenCalledTimes(1);
  expect(signup).toHaveBeenCalledWith({
    name: "Jane Doe",
    email: "jane@example.com",
    password: "Secret123!",
  });
});
test("redirects to previous page after successful login", async () => {
  const user = userEvent.setup();
  const { login } = useAuth();
  login.mockResolvedValueOnce(undefined);

  const { container } = render(
    <MemoryRouter
      initialEntries={[
        { pathname: "/login", state: { from: { pathname: "/submissions" } } },
      ]}
    >
      <Login />
    </MemoryRouter>
  );

  await user.type(screen.getByPlaceholderText("you@example.com"), "dev@example.com");
  await user.type(screen.getByPlaceholderText("••••••••"), "Secret123!");
  await user.click(container.querySelector('button[type="submit"]'));

  expect(login).toHaveBeenCalledTimes(1);
  expect(mockNavigate).toHaveBeenCalledWith("/submissions", { replace: true });
});
test("redirects to /builder when no previous route state exists", async () => {
  const user = userEvent.setup();
  const { login } = useAuth();
  login.mockResolvedValueOnce(undefined);

  const { container } = render(
    <MemoryRouter initialEntries={["/login"]}>
      <Login />
    </MemoryRouter>
  );

  await user.type(screen.getByPlaceholderText("you@example.com"), "dev@example.com");
  await user.type(screen.getByPlaceholderText("••••••••"), "Secret123!");
  await user.click(container.querySelector('button[type="submit"]'));

  expect(mockNavigate).toHaveBeenCalledWith("/builder", { replace: true });
});
test("validate rejects invalid email format on submit", async () => {
  const user = userEvent.setup();
  const { login } = useAuth();

  const { container } = render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

  await user.type(screen.getByPlaceholderText("you@example.com"), "not-an-email");
  await user.type(screen.getByPlaceholderText("••••••••"), "Secret123!");
  await user.click(container.querySelector('button[type="submit"]'));

  expect(
    await screen.findByText("Enter a valid email with a domain (e.g. you@example.com).")
  ).toBeInTheDocument();
  expect(login).not.toHaveBeenCalled();
});
test("validate enforces name, password length, and confirmPassword in signup mode", async () => {
  const user = userEvent.setup();
  const { signup } = useAuth();

  const { container } = render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

  await user.click(screen.getByRole("button", { name: /sign up/i }));
  await user.type(screen.getByPlaceholderText("you@example.com"), "jane@example.com");

  const [passwordInput, confirmPasswordInput] = screen.getAllByPlaceholderText("••••••••");
  await user.type(passwordInput, "123");
  await user.type(confirmPasswordInput, "456");

  await user.click(container.querySelector('button[type="submit"]'));

  expect(await screen.findByText("Name is required.")).toBeInTheDocument();
  expect(screen.getByText("Password must be at least 6 characters.")).toBeInTheDocument();
  expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
  expect(signup).not.toHaveBeenCalled();
});
test("validate requires confirmPassword in signup mode", async () => {
  const user = userEvent.setup();
  const { signup } = useAuth();

  const { container } = render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

  await user.click(screen.getByRole("button", { name: /sign up/i }));
  await user.type(screen.getByPlaceholderText("Your full name"), "Jane Doe");
  await user.type(screen.getByPlaceholderText("you@example.com"), "jane@example.com");

  const [passwordInput] = screen.getAllByPlaceholderText("••••••••");
  await user.type(passwordInput, "Secret123!");

  await user.click(container.querySelector('button[type="submit"]'));

  expect(await screen.findByText("Please confirm your password.")).toBeInTheDocument();
  expect(signup).not.toHaveBeenCalled();
});
test("handleBlur marks email touched and inputClass applies red border on error", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

  const emailInput = screen.getByPlaceholderText("you@example.com");
  await user.type(emailInput, "bad-email");
  await user.tab();

  expect(await screen.findByText(/enter a valid email/i)).toBeInTheDocument();
  expect(emailInput).toHaveClass("border-red-500");
});
test("inputClass keeps default border when field is valid after blur", async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

  const emailInput = screen.getByPlaceholderText("you@example.com");
  await user.type(emailInput, "dev@example.com");
  await user.tab();

  expect(screen.queryByText(/email is required/i)).not.toBeInTheDocument();
  expect(emailInput).toHaveClass("border-slate-300");
  expect(emailInput).not.toHaveClass("border-red-500");
});

});