import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Pagination } from "~/components/Pagination";

describe("Pagination", () => {
  const defaultProps = {
    query: "batman",
    page: 1,
    totalPages: 5,
  };

  it.each([0, 1])(
    "should hide pagination when totalPages is %i",
    (totalPages) => {
      render(<Pagination {...defaultProps} totalPages={totalPages} />);

      expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    },
  );

  it("should display the current page and total pages", () => {
    render(<Pagination {...defaultProps} />);

    expect(screen.getByText("Page 1 of 5")).toBeInTheDocument();
  });

  it("should not render Previous on the first page", () => {
    render(<Pagination {...defaultProps} />);

    expect(
      screen.queryByRole("link", { name: "Previous page" }),
    ).not.toBeInTheDocument();
  });

  it("should render the correct Next link", () => {
    render(<Pagination {...defaultProps} />);

    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      "/?query=batman&page=2",
    );
  });

  it("should render both links on an intermediate page", () => {
    render(<Pagination {...defaultProps} page={3} />);

    expect(screen.getByRole("link", { name: "Previous page" })).toHaveAttribute(
      "href",
      "/?query=batman&page=2",
    );

    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      "/?query=batman&page=4",
    );
  });

  it("should not render Next on the last page", () => {
    render(<Pagination {...defaultProps} page={5} />);

    expect(
      screen.queryByRole("link", { name: "Next page" }),
    ).not.toBeInTheDocument();
  });

  it("should encode special characters in the query", () => {
    render(<Pagination {...defaultProps} query="Batman & Robin" />);

    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      "/?query=Batman+%26+Robin&page=2",
    );
  });

  it("should provide an accessible navigation label", () => {
    render(<Pagination {...defaultProps} />);

    expect(
      screen.getByRole("navigation", {
        name: "Search results pagination",
      }),
    ).toBeInTheDocument();
  });
});
