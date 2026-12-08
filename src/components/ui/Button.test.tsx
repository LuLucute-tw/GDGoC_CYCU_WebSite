import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  afterEach(cleanup);

  it("renders a native button that defaults to type=button and keeps an explicit type", () => {
    render(<><Button>Default</Button><Button type="submit">Submit</Button></>);
    expect(screen.getByRole("button", { name: "Default" })).toHaveAttribute("type", "button");
    expect(screen.getByRole("button", { name: "Submit" })).toHaveAttribute("type", "submit");
  });

  it("passes handlers, aria props and ref through, and lets clicks bubble", () => {
    const onClick = vi.fn(), onMouseEnter = vi.fn(), parentClick = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    render(<div onClick={parentClick}><Button ref={ref} className="x" aria-pressed onClick={onClick} onMouseEnter={onMouseEnter}>Go</Button></div>);
    const button = screen.getByRole("button", { name: "Go" });
    fireEvent.mouseEnter(button);
    fireEvent.click(button);
    expect(onMouseEnter).toHaveBeenCalledOnce();
    expect(onClick).toHaveBeenCalledOnce();
    expect(parentClick).toHaveBeenCalledOnce();
    expect(button).toHaveClass("x");
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(ref.current).toBe(button);
    ref.current?.focus();
    expect(document.activeElement).toBe(button);
  });

  it("does not fire onClick when disabled", () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Off</Button>);
    const button = screen.getByRole("button", { name: "Off" });
    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(onClick).not.toHaveBeenCalled();
  });
});
