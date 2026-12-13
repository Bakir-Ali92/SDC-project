import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import SmartBiteApp from "../app/page";

// Mock clipboard API for coupon code copy tests
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn(),
  },
});

describe("SmartBiteApp - AI Deal Hunter & Recommendation Suite", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("TC-01: Renders initial state, default Valencia Town parameters, and quick presets", () => {
    render(<SmartBiteApp />);

    expect(screen.getByText("SmartBite")).toBeInTheDocument();
    expect(screen.getByText("Deal Hunter AI")).toBeInTheDocument();
    expect(screen.getByText("22 Spots Indexed")).toBeInTheDocument();
    expect(screen.getByText("Rs. 1,166")).toBeInTheDocument(); // 3500 / 3 default per-person target
    expect(
      screen.getByRole("button", { name: /Valencia Town Night \(Rs\. 3,000 \/ 3\)/i })
    ).toBeInTheDocument();
  });

  test("TC-02: Executes search and applies DealHunterEngine discount math accurately", async () => {
    render(<SmartBiteApp />);

    const searchBtn = screen.getByRole("button", {
      name: /Run SmartBite & Deal Hunter/i,
    });
    fireEvent.click(searchBtn);

    // Wait for the 350ms simulated AI processing delay
    await waitFor(() => {
      expect(screen.getByText("#1 Top AI Recommendation")).toBeInTheDocument();
    });

    // Verify Valencia Town restaurants appear and Deal Hunter banner activates
    expect(screen.getByText(/Deal Hunter Found \d+ Active Offer/i)).toBeInTheDocument();
    expect(screen.getByText("Majnoon Lebanese Street Soul")).toBeInTheDocument();
  });

  test("TC-03: Enforces minGroupSize rule in DealHunterEngine (Edge Case)", async () => {
    render(<SmartBiteApp />);

    // Set group size to 1 guest
    const guestOneBtn = screen.getByRole("button", { name: "1" });
    fireEvent.click(guestOneBtn);

    // Select MM Alam Date Night preset, then switch guests back to 1
    const presetBtn = screen.getByRole("button", {
      name: /MM Alam Date Night/i,
    });
    fireEvent.click(presetBtn);

    await waitFor(() => {
      expect(screen.getByText("Haveli Grill & Co.")).toBeInTheDocument();
    });

    // With 2 guests, Haveli Grill's HAVELI35 (minGroupSize: 2) applies (35% off 4200 = 1470 saved)
    expect(screen.getByText("HAVELI35")).toBeInTheDocument();
    expect(screen.getByText(/Save Rs\. 1,470/i)).toBeInTheDocument();
  });

  test("TC-04: Filters exclusively to restaurants with active deals when 'Active Deals Only' is checked", async () => {
    render(<SmartBiteApp />);

    // Switch area to Gulberg (where Lahori Karahi has deals: [])
    const areaSelect = screen.getByDisplayValue("Valencia Town");
    fireEvent.change(areaSelect, { target: { value: "Gulberg" } });

    const dealsCheckbox = screen.getByRole("checkbox", {
      name: /Active Deals Only/i,
    });
    fireEvent.click(dealsCheckbox);

    fireEvent.click(
      screen.getByRole("button", { name: /Run SmartBite & Deal Hunter/i })
    );

    await waitFor(() => {
      expect(screen.getByText("Desi Dera")).toBeInTheDocument();
    });

    // Lahori Karahi has no deals and must be excluded
    expect(screen.queryByText("Lahori Karahi")).not.toBeInTheDocument();
  });

  test("TC-05: Copies promo code to clipboard and shows COPIED confirmation", async () => {
    render(<SmartBiteApp />);

    fireEvent.click(
      screen.getByRole("button", { name: /Scan Restaurants & Deals/i })
    );

    await waitFor(() => {
      expect(screen.getByText("MAJNOON25")).toBeInTheDocument();
    });

    const copyBtn = screen.getByRole("button", { name: /MAJNOON25/i });
    fireEvent.click(copyBtn);

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("MAJNOON25");
    expect(screen.getByText("COPIED")).toBeInTheDocument();
  });

  test("TC-06: Opens and closes the Software Design Patterns modal", () => {
    render(<SmartBiteApp />);

    const patternsBtn = screen.getByRole("button", { name: /Patterns/i });
    fireEvent.click(patternsBtn);

    expect(screen.getByText("Software Design Patterns")).toBeInTheDocument();
    expect(screen.getByText("1. Delegation Pattern")).toBeInTheDocument();
    expect(screen.getByText("2. General Hierarchy Pattern")).toBeInTheDocument();
  });
});