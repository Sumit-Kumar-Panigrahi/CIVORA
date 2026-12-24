import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/(public)/page";
import AboutPage from "@/app/(public)/about/page";
import FeaturesPage from "@/app/(public)/features/page";
import HowItWorksPage from "@/app/(public)/how-it-works/page";
import CampusDirectoryPage from "@/app/(public)/campus-directory/page";
import ContactPage from "@/app/(public)/contact/page";
import LoginPlaceholderPage from "@/app/login/page";
import RegisterPlaceholderPage from "@/app/register/page";

const PUBLIC_DIRECTORY_FACILITIES = [
  {
    id: "fac-lh-101",
    institutionName: "Civora University — Demo Campus",
    isDemo: true,
    code: "AB-A-101",
    name: "Lecture Hall 101",
    buildingName: "Academic Block A",
    buildingCode: "AB-A",
    zone: "North Quad",
    facilityType: "classroom",
    capacity: 120,
    availabilityStatus: "available",
    conditionStatus: "good",
    studentBookable: false,
    facultyBookable: true,
    summary: "Tiered general-purpose lecture theatre.",
    equipment: ["Dual Projector"],
    // Extra fields returned by mistake must be ignored by the client renderer.
    internalNotes: "SECRET_INTERNAL_NOTE",
  },
  {
    id: "fac-lab-202",
    institutionName: "Civora University — Demo Campus",
    isDemo: true,
    code: "ENG-B-202",
    name: "Computing Lab 2",
    buildingName: "Engineering Annex",
    buildingCode: "ENG-B",
    zone: "West Wing",
    facilityType: "lab",
    capacity: 60,
    availabilityStatus: "maintenance",
    conditionStatus: "fair",
    studentBookable: false,
    facultyBookable: true,
    summary: "Instructional computing laboratory.",
    equipment: ["60 Workstations"],
  },
];

function mockDirectoryFetch(data: unknown[] = PUBLIC_DIRECTORY_FACILITIES) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ ok: true, data }),
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

vi.mock("@clerk/nextjs", () => ({
  SignIn: () => <div data-testid="clerk-sign-in">Clerk SignIn</div>,
  SignUp: () => <div data-testid="clerk-sign-up">Clerk SignUp</div>,
}));

describe("Civora Phase 2 Public Website", () => {
  beforeEach(() => {
    mockDirectoryFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it("renders the Home page hero, product preview, and role workflow sections", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /A smarter way to manage, maintain and optimise your campus\./i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Illustrative Operations Preview — Demo Campus/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Operations Overview" })
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Faculty" })).toBeInTheDocument();
  });

  it("renders About, Features, and How It Works pages with PS-01 scope accuracy", () => {
    render(<AboutPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "About Civora" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Water or electricity consumption monitoring/i)
    ).toBeInTheDocument();

    render(<FeaturesPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Platform Capabilities" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /Seven Practical, Human-in-the-Loop AI Capabilities/i,
      })
    ).toBeInTheDocument();

    render(<HowItWorksPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "How Civora Works" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: /Conflict-Free Facility Booking/i,
      })
    ).toBeInTheDocument();
  });

  it("loads privacy-filtered facilities from /api/public/directory, filters them, and opens detail dialog", async () => {
    const fetchMock = mockDirectoryFetch();
    render(<CampusDirectoryPage />);
    expect(
      screen.getByText(/Public Visibility & Privacy Boundary/i)
    ).toBeInTheDocument();

    expect(await screen.findByText("Lecture Hall 101")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/public/directory",
      expect.objectContaining({ method: "GET" })
    );
    expect(screen.queryByText("SECRET_INTERNAL_NOTE")).not.toBeInTheDocument();

    const searchInput = screen.getByLabelText("Search Facilities");
    fireEvent.change(searchInput, { target: { value: "Computing Lab 2" } });
    expect(screen.getByText("Computing Lab 2")).toBeInTheDocument();
    expect(screen.queryByText("Lecture Hall 101")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByText("Civora University — Demo Campus")
    ).toBeInTheDocument();
  });

  it("shows EmptyState and resets filters when no directory facilities match", async () => {
    render(<CampusDirectoryPage />);
    expect(await screen.findByText("Lecture Hall 101")).toBeInTheDocument();
    const searchInput = screen.getByLabelText("Search Facilities");
    fireEvent.change(searchInput, { target: { value: "NonExistentHall999" } });

    expect(
      screen.getByText("No matching public facilities")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset All Filters" }));
    expect(screen.getByText("Lecture Hall 101")).toBeInTheDocument();
  });

  it("shows loading, empty, and retryable error states for the public directory", async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((resolve) => {
            resolveFetch = resolve;
          })
      )
    );

    const { unmount } = render(<CampusDirectoryPage />);
    expect(
      screen.getByLabelText("Loading public campus directory")
    ).toBeInTheDocument();

    resolveFetch({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, data: [] }),
    });
    expect(
      await screen.findByText("No public facilities listed yet")
    ).toBeInTheDocument();
    unmount();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ ok: false, error: { message: "unavailable" } }),
      })
    );
    render(<CampusDirectoryPage />);
    expect(
      await screen.findByText("Unable to load the public campus directory")
    ).toBeInTheDocument();

    mockDirectoryFetch();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() =>
      expect(screen.getByText("Lecture Hall 101")).toBeInTheDocument()
    );
  });

  it("validates Contact enquiry form and displays honest demonstration status", () => {
    render(<ContactPage />);
    fireEvent.click(
      screen.getByRole("button", { name: "Validate Demonstration Form" })
    );
    expect(
      screen.getByText(/Please enter your full name/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Dr. Ananya Rao" },
    });
    fireEvent.change(screen.getByLabelText("Institutional Email"), {
      target: { value: "ananya@university.edu" },
    });
    fireEvent.change(screen.getByLabelText("Institution / University"), {
      target: { value: "Demo University" },
    });
    fireEvent.change(screen.getByLabelText("Enquiry Details"), {
      target: {
        value: "We would like to review the campus infrastructure workflow.",
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Validate Demonstration Form" })
    );
    expect(
      screen.getByText(/Form validated locally \(Demonstration Only — Not Sent\)/i)
    ).toBeInTheDocument();
  });

  it("renders Phase 4 Clerk auth pages for /login and /register", () => {
    render(<LoginPlaceholderPage />);
    expect(screen.getByTestId("clerk-sign-in")).toBeInTheDocument();

    render(<RegisterPlaceholderPage />);
    expect(screen.getByTestId("clerk-sign-up")).toBeInTheDocument();
  });
});
