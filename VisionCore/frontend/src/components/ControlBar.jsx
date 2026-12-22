import { memo } from "react";
import { Button } from "./ui";

/** Sits at the bottom of the screen on phones (thumb reach), inline on desktop. */
function ControlBar({ online, running, onStart, onStop }) {
  return (
    <div
      role="group"
      aria-label="Pipeline controls"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-page/90 p-3 backdrop-blur lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 lg:max-w-none">
        <Button variant="primary" onClick={onStart} disabled={!online || running}>
          Start camera
        </Button>
        <Button variant="secondary" onClick={onStop} disabled={!online || !running}>
          Stop
        </Button>
      </div>
    </div>
  );
}

export default memo(ControlBar);