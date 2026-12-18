import {
  ActionIcon,
  Button,
  Drawer,
  Modal,
  Input,
  InputWrapper,
  Badge,
  Avatar,
  createTheme,
  darken,
  type CSSVariablesResolver,
} from "@mantine/core";

const shared = {
  "--mantine-color-body": "var(--paper)",
  "--mantine-color-text": "var(--ink)",
  "--mantine-color-dimmed": "var(--muted)",
  "--mantine-color-placeholder": "var(--muted)",
  "--mantine-color-default": "var(--field)",
  "--mantine-color-default-hover": "var(--shade)",
  "--mantine-color-default-border": "var(--line)",
  "--mantine-color-default-color": "var(--ink)",
  "--mantine-color-error": "var(--danger)",
  "--mantine-primary-color-filled": "var(--ink)",
  "--mantine-primary-color-filled-hover": "var(--purple)",
};
export const variables: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    ...shared,
    "--paper": "#f6f5f0",
    "--ink": "#191918",
    "--muted": "#5b5853",
    "--line": "#dbdad3",
    "--shade": "#eae9e3",
    "--field": "#fffefa",
    "--green": "#116044",
    "--mint": "#d9f2e8",
    "--lilac": "#eeebf5",
    "--purple": "#594180",
    "--danger": "#893c43",
    "--gold": "#795609",
    "--sand": "#f7e5a8",
  },
  dark: {
    ...shared,
    "--paper": "#191b1b",
    "--ink": "#f3f2ed",
    "--muted": "#c0c1bc",
    "--line": "#414342",
    "--shade": "#303332",
    "--field": "#222424",
    "--green": "#98ebc1",
    "--mint": "#183e32",
    "--lilac": "#343042",
    "--purple": "#d2bdfc",
    "--danger": "#ffadaf",
    "--sand": "#483e27",
    "--gold": "#ffe39a",
  },
});

const motion = {
  duration: 160,
  exitDuration: 0,
  timingFunction: "cubic-bezier(0.2, 0.8, 0.2, 1)",
};
const panelStyles = {
  content: { background: "var(--paper)", overflowWrap: "anywhere" as const },
  header: { background: "var(--paper)" },
  title: { fontSize: 20, fontWeight: 600 },
};
const closeButtonProps = { "aria-label": "Close" };
export const theme = createTheme({
  fontFamily:
    'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  fontSizes: { sm: "13px", md: "14px" },
  defaultRadius: "sm",
  radius: { sm: "6px" },
  respectReducedMotion: true,
  primaryColor: "grape",
  colors: {
    grape: [
      "#f6f3fb",
      "#eeebf5",
      "#e3d9fa",
      "#d2bdfc",
      "#b29bd6",
      "#9173b7",
      "#72529e",
      "#594180",
      "#443261",
      "#343042",
    ],
  },
  primaryShade: { light: 7, dark: 3 },
  components: {
    Button: Button.extend({
      defaultProps: { variant: "default" },
      styles: { label: { gap: 8 } },
      vars: (_, props) => ({
        root: {
          "--button-height": "38px",
          "--button-padding-x": "13px",
          ...(props.variant === "filled" && !props.color
            ? {
                "--button-bg": "var(--ink)",
                "--button-hover": "var(--purple)",
                "--button-color": "var(--paper)",
                "--button-hover-color": "var(--paper)",
              }
            : {}),
          ...(props.variant === "subtle" && !props.color
            ? {
                "--button-color": "var(--ink)",
                "--button-hover": "var(--shade)",
              }
            : {}),
        },
      }),
    }),
    ActionIcon: ActionIcon.extend({
      defaultProps: { variant: "default", size: 38 },
    }),
    Input: Input.extend({
      styles: { input: { backgroundColor: "var(--field)", minHeight: 38 } },
      vars: () => ({
        wrapper: {
          "--input-height": "38px",
        },
      }),
    }),
    InputWrapper: InputWrapper.extend({
      styles: { label: { marginBottom: 5 } },
    }),
    Avatar: Avatar.extend({
      defaultProps: { size: 36, radius: "xl" },
      vars: (theme, props) => {
        const tone = props.color ?? "grape";
        return {
          root: {
            "--avatar-color": darken(theme.colors[tone][9], 0.3),
            "--avatar-bg": `var(--mantine-color-${tone}-1)`,
          },
        };
      },
    }),
    Badge: Badge.extend({
      defaultProps: { size: "lg", variant: "light" },
      styles: {
        root: {
          textTransform: "none",
          letterSpacing: 0,
          fontWeight: 550,
          verticalAlign: "middle",
        },
      },
    }),
    Drawer: Drawer.extend({
      defaultProps: {
        position: "right",
        closeButtonProps,
        transitionProps: {
          ...motion,
          transition: {
            in: { opacity: 1, transform: "translateX(0)" },
            out: { opacity: 0, transform: "translateX(20px)" },
            transitionProperty: "transform, opacity",
          },
        },
      },
      styles: panelStyles,
    }),
    Modal: Modal.extend({
      defaultProps: {
        closeButtonProps,
        transitionProps: {
          ...motion,
          transition: {
            in: { opacity: 1, transform: "scale(1)" },
            out: { opacity: 0, transform: "scale(0.98)" },
            transitionProperty: "transform, opacity",
          },
        },
      },
      styles: panelStyles,
    }),
  },
});
