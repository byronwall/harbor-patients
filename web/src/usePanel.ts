import { useState, type MouseEvent } from "react";

// Keyboard openings skip motion. Return focus before a second panel can open.
export function usePanel() {
  const [trigger, setTrigger] = useState<{
    button: HTMLButtonElement;
    keyboard: boolean;
  }>();
  function open(event: MouseEvent<HTMLButtonElement>) {
    setTrigger({ button: event.currentTarget, keyboard: event.detail === 0 });
  }
  function close() {
    setTrigger(undefined);
    trigger?.button.focus({ preventScroll: true });
  }
  return {
    open,
    close,
    props: {
      opened: !!trigger,
      onClose: close,
      returnFocus: false,
      ...(trigger?.keyboard ? { transitionProps: { duration: 0 } } : {}),
    },
  };
}
