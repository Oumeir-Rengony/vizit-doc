import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";

import { Toaster } from "@/components/ui/toast";

/** Renders a screen as the layout does, with room for messages. */
export function renderScreen(screen: ReactElement) {
  const user = userEvent.setup();
  const view = render(<Toaster>{screen}</Toaster>);
  return { user, ...view };
}
