import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "@/app/(public)/page";
import AboutPage from "@/app/(public)/about/page";
import FeaturesPage from "@/app/(public)/features/page";
import HowItWorksPage from "@/app/(public)/how-it-works/page";
import CampusDirectoryPage from "@/app/(public)/campus-directory/page";
import ContactPage from "@/app/(public)/contact/page";
import LoginPlaceholderPage from "@/app/login/page";
import RegisterPlaceholderPage from "@/app/register/page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

describe("Civora Phase 2 Public Website", () => {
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

  it("filters public Demo Campus facilities and opens facility detail dialog", () => {
    render(<CampusDirectoryPage />);
    expect(
      screen.getByText(/Public Visibility & Privacy Boundary/i)
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText("Search Facilities");
    fireEvent.change(searchInput, { target: { value: "Computing Lab 2" } });
    expect(screen.getByText("Computing Lab 2")).toBeInTheDocument();
    expect(screen.queryByText("Lecture Hall 101")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Demo Campus (Public)")).toBeInTheDocument();
  });

  it("shows EmptyState and resets filters when no directory facilities match", () => {
    render(<CampusDirectoryPage />);
    const searchInput = screen.getByLabelText("Search Facilities");
    fireEvent.change(searchInput, { target: { value: "NonExistentHall999" } });

    expect(
      screen.getByText("No matching public facilities")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset All Filters" }));
    expect(screen.getByText("Lecture Hall 101")).toBeInTheDocument();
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

  it("renders Phase 4 placeholder pages for /login and /register", () => {
    render(<LoginPlaceholderPage />);
    expect(
      screen.getByText("Institutional Sign-In Coming Soon")
    ).toBeInTheDocument();

    render(<RegisterPlaceholderPage />);
    expect(
      screen.getByText("Account Registration Coming Soon")
    ).toBeInTheDocument();
  });
});
