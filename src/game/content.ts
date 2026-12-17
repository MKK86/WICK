import type { Level } from "../engine/types";
import type first from "../../content/worlds/01-dark-forest/world.json";
export const worlds = Object.values(
  import.meta.glob<typeof first>("../../content/worlds/*/world.json", {
    eager: true,
    import: "default",
  }),
);
const campaign = Object.values(
  import.meta.glob<Level>("../../content/worlds/*/levels/*.json", {
    eager: true,
    import: "default",
  }),
);
const ordered = campaign.sort((a, b) => a.id.localeCompare(b.id));
export const levels =
  import.meta.env.VITE_FORGE === "1"
    ? [
        ...Object.values(
          import.meta.glob<Level>("../../content/_forge/first-five/*.json", {
            eager: true,
            import: "default",
          }),
        ).sort((a, b) => a.id.localeCompare(b.id)),
        ...ordered.filter((l) => l.id === "01-20"),
      ]
    : ordered;
export const scenes = import.meta.glob("../../content/cutscenes/*.json", {
  eager: true,
  import: "default",
});
export const strings = import.meta.glob("../../content/text/*.json", {
  eager: true,
  import: "default",
});
