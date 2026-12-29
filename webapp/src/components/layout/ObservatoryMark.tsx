import { PlanetIcon } from "@phosphor-icons/react/dist/csr/Planet";
import { Orb } from "./Orb";

export function ObservatoryMark() {
  return (
    <>
      <PlanetIcon
        className="cosmic-mark"
        weight="duotone"
        size={38}
        aria-hidden="true"
      />
      <Orb />
    </>
  );
}
