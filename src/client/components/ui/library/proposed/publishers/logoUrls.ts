/** PROPOSED. Asset URLs of the monochrome publisher logos (Vite resolves each import to a URL; jest maps it to a stub). */
import abramsComicarts from "../../../../../assets/publishers/abrams-comicarts.svg";
import archie from "../../../../../assets/publishers/archie.svg";
import fantagraphics from "../../../../../assets/publishers/fantagraphics.svg";
import kodansha from "../../../../../assets/publishers/kodansha.svg";
import valiant from "../../../../../assets/publishers/valiant.svg";
import dc from "../../../../../assets/publishers/dc.svg";
import darkHorse from "../../../../../assets/publishers/dark-horse.svg";
import idw from "../../../../../assets/publishers/idw.svg";
import image from "../../../../../assets/publishers/image.svg";
import marvel from "../../../../../assets/publishers/marvel.svg";
import vault from "../../../../../assets/publishers/vault.svg";
import vertigo from "../../../../../assets/publishers/vertigo.svg";
import viz from "../../../../../assets/publishers/viz.svg";
import yenPress from "../../../../../assets/publishers/yen-press.svg";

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
};
