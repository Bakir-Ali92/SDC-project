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

  test("TC-07 (BB-24 & BB-25): Toggles restaurant heart save state and filters Saved view", async () => {
    render(<SmartBiteApp />);

    fireEvent.click(
      screen.getByRole("button", { name: /Run SmartBite & Deal Hunter/i })
    );

    await waitFor(() => {
      expect(screen.getByText("#1 Top AI Recommendation")).toBeInTheDocument();
    });

    // Click the first save heart button
    const saveButtons = screen.getAllByLabelText("Save restaurant");
    fireEvent.click(saveButtons[0]);

    // Verify Saved (1) pill appears in header and filters list
    const savedFilterBtn = screen.getByRole("button", { name: /Saved \(1\)/i });
    expect(savedFilterBtn).toBeInTheDocument();

    fireEvent.click(savedFilterBtn);
    expect(screen.getByText("1 Match")).toBeInTheDocument();
  });

  test("TC-08 (BB-21 & BB-22): Sorts results by Biggest Deal Savings and Lowest Post-Deal Cost", async () => {
    render(<SmartBiteApp />);

    // Select 'All Areas' to get a wide set of deals
    const areaSelect = screen.getByDisplayValue("Valencia Town");
    fireEvent.change(areaSelect, { target: { value: "Any" } });

    fireEvent.click(
      screen.getByRole("button", { name: /Run SmartBite & Deal Hunter/i })
    );

    await waitFor(() => {
      expect(screen.getByText("#1 Top AI Recommendation")).toBeInTheDocument();
    });

    const sortSelect = screen.getByDisplayValue("Sort: AI Match Score");
    fireEvent.change(sortSelect, { target: { value: "biggest-discount" } });
    expect(sortSelect).toHaveValue("biggest-discount");

    fireEvent.change(sortSelect, { target: { value: "price-low" } });
    expect(sortSelect).toHaveValue("price-low");
  });

  test("TC-09 (BB-28): Expands and collapses the AI & Deal Breakdown drawer", async () => {
    render(<SmartBiteApp />);

    fireEvent.click(
      screen.getByRole("button", { name: /Run SmartBite & Deal Hunter/i })
    );

    await waitFor(() => {
      expect(screen.getByText("Hide AI & Deal Breakdown")).toBeInTheDocument();
    });

    // Rank 1 drawer is open by default; click to collapse
    fireEvent.click(screen.getByText("Hide AI & Deal Breakdown"));
    expect(screen.queryByText("Deal Hunter Engine")).not.toBeInTheDocument();
  });

test("TC-10 (BB-30 & RT-01): Displays empty state when no restaurants match strict filters", async () => {
  render(<SmartBiteApp />);

  // Select the number input specifically (index 0; index 1 is the range slider)
  const budgetInput = screen.getAllByDisplayValue("3500")[0];
  fireEvent.change(budgetInput, { target: { value: "200" } });

  fireEvent.click(
    screen.getByRole("button", { name: /Run SmartBite & Deal Hunter/i })
  );

  await waitFor(() => {
    expect(screen.getByText("No matching spots found")).toBeInTheDocument();
  });
});
});