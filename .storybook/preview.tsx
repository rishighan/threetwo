import React, { useEffect } from "react";
import type { Preview } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
// Same stylesheet the app loads (src/client/components/App.tsx): Tailwind 4 + app fonts.
import "../src/app.css";

// Mirrors src/client/hooks/useDarkMode.tsx: toggles the `dark` class on <html>.
// Docs pages are always light (Storybook's docs chrome has no dark theme); the Theme toolbar toggle applies to the Canvas,
// and stories show dark-surface rows explicitly.
const ThemeWrapper = ({
  theme,
  children,
}: {
  theme: string;
  children: React.ReactNode;
}) => {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove(theme === "dark" ? "light" : "dark");
    root.classList.add(theme);
    document.body.classList.remove("bg-white", "bg-slate-800", "text-slate-900", "text-slate-100");
    document.body.classList.add(
      ...(theme === "dark"
        ? ["bg-slate-800", "text-slate-100"]
        : ["bg-white", "text-slate-900"]),
    );
  }, [theme]);
  return <>{children}</>;
};

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Color theme (toggles the `dark` class)",
      defaultValue: "light",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      // Fresh client per story render, like the app's client config in src/client/index.tsx.
      const [queryClient] = React.useState(
        () =>
          new QueryClient({
            defaultOptions: {
              queries: { retry: false, refetchOnWindowFocus: false },
            },
          }),
      );
      return (
        <ThemeWrapper theme={context.viewMode === "docs" ? "light" : (context.globals.theme ?? "light")}>
          <QueryClientProvider client={queryClient}>
            <MemoryRouter>
              <Story />
            </MemoryRouter>
          </QueryClientProvider>
        </ThemeWrapper>
      );
    },
  ],
  parameters: {
    options: {
      // Sidebar order.
      storySort: {
        order: [
          "Design System",
          ["Introduction", "Foundations", "Decisions"],
          "Components",
          [
            "Button",
            "Spinner and Skeleton",
            "PageHeader",
            "SectionHeading",
            "OverlayHeader",
            "OverlayFooter",
            "Field",
            "Input",
            "TextArea",
            "Select",
            "Toggle",
            "Checkbox",
            "ChoiceChip",
            "MultiSelect",
            "DatePickerField",
            "Badge",
            "Pill",
            "Alert",
            "TabsNav",
            "SearchResultCard",
            "EmptyState",
            "Badge vs Pill",
            "Icon",
            "Publisher logo",
          ],
          "Patterns",
          "Pages",
          "Proposed",
        ],
      },
    },
    backgrounds: { disable: true },
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
};

export default preview;
