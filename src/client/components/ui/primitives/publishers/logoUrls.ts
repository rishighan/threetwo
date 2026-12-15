/** Asset URLs of the monochrome publisher logos (Vite resolves each import to a URL; jest maps it to a stub). */
import abramsComicarts from "../../../../assets/publishers/abrams-comicarts.svg";
import archie from "../../../../assets/publishers/archie.svg";
import fantagraphics from "../../../../assets/publishers/fantagraphics.svg";
import kodansha from "../../../../assets/publishers/kodansha.svg";
import valiant from "../../../../assets/publishers/valiant.svg";
import dc from "../../../../assets/publishers/dc.svg";
import darkHorse from "../../../../assets/publishers/dark-horse.svg";
import idw from "../../../../assets/publishers/idw.svg";
import image from "../../../../assets/publishers/image.svg";
import marvel from "../../../../assets/publishers/marvel.svg";
import vault from "../../../../assets/publishers/vault.svg";
import vertigo from "../../../../assets/publishers/vertigo.svg";
import viz from "../../../../assets/publishers/viz.svg";
import yenPress from "../../../../assets/publishers/yen-press.svg";
import boom from "../../../../assets/publishers/boom.svg";
import dynamite from "../../../../assets/publishers/dynamite.svg";
import oni from "../../../../assets/publishers/oni.svg";
import topCow from "../../../../assets/publishers/top-cow.svg";
import titan from "../../../../assets/publishers/titan.svg";
import aftershock from "../../../../assets/publishers/aftershock.svg";
import madCave from "../../../../assets/publishers/mad-cave.svg";
import zenescope from "../../../../assets/publishers/zenescope.svg";
import humanoids from "../../../../assets/publishers/humanoids.svg";
import panini from "../../../../assets/publishers/panini.svg";
import tokyopop from "../../../../assets/publishers/tokyopop.svg";
import drawnAndQuarterly from "../../../../assets/publishers/drawn-and-quarterly.svg";
import scout from "../../../../assets/publishers/scout.svg";
import sourcePoint from "../../../../assets/publishers/source-point.svg";
import ablaze from "../../../../assets/publishers/ablaze.svg";
import sevenSeas from "../../../../assets/publishers/seven-seas.svg";

/** Keyed by canonical publisher id (see publisherMap.ts). A test checks every non-null logo has an entry here. */
export const publisherLogoUrls: Record<string, string> = {
  "abrams-comicarts": abramsComicarts,
  archie,
  fantagraphics,
  kodansha,
  valiant,
  dc,
  "dark-horse": darkHorse,
  idw,
  image,
  marvel,
  vault,
  vertigo,
  viz,
  "yen-press": yenPress,
  boom,
  dynamite,
  oni,
  "top-cow": topCow,
  titan,
  aftershock,
  "mad-cave": madCave,
  zenescope,
  humanoids,
  panini,
  tokyopop,
  "drawn-and-quarterly": drawnAndQuarterly,
  scout,
  "source-point": sourcePoint,
  ablaze,
  "seven-seas": sevenSeas,
};
