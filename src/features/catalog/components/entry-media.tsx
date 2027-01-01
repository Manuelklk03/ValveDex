import Image from "next/image";
import { ImageCompare } from "@/components/ui/image-compare";
import { ModelSwitch } from "@/components/ui/model-switch";
import { csKnives } from "@/data/cs-knives";
import { csKeychains, csSkins, csStickers } from "@/data/cs-skins";
import { tf2Weapons } from "@/data/tf2-weapons";
import { SkinViewer } from "./skin-viewer";
import { Tf2Viewer } from "./tf2-viewer";
import type { EntryAppearance } from "@/domain/entry";
import { getT } from "@/lib/i18n/server";
import { translateDeep } from "@/lib/i18n/content";
import styles from "./entry-media.module.css";

type EntryMediaProps = {
  appearance: EntryAppearance;
  entryName: string;
  // El visor 3D se abre solo (cabecera de la ficha como mundo)
  start3d?: boolean;
  // Sin pie de crédito: en la cabecera de la ficha, los créditos van en la capa «Fuentes»
  hideCredit?: boolean;
  // Es la imagen de la cabecera de la ficha: con alto máximo para que una figura alta no se salga del marco
  hero?: boolean;
};

// La ficha «Cuchillo» de CS:GO y CS2 elige entre varios cuchillos, cada uno con sus skins
const KNIFE =
  /\/cs-weapon-knife-(counter-strike-(?:global-offensive|2))\.webp$/;

// Las armas con selector (skins de Counter-Strike, variantes de Team Fortress 2) piden el banco de trabajo: visor a
// todo el ancho en lugar de la columna de la cabecera
export function hasWorkbench(appearance?: EntryAppearance) {
  const src = (appearance?.images?.hd ?? appearance?.images?.original)?.src;
  if (!src) return false;
  const tf2 = src.match(/\/(tf-[a-z-]+)-team-fortress-2\.webp$/)?.[1];
  return (
    KNIFE.test(src) ||
    csSkins.some(
      ([id, game]) => src === `/images/entries/${id}-${game}.webp`,
    ) ||
    Boolean(tf2 && tf2 in tf2Weapons)
  );
}

// Imagen de una aparición con su crédito: comparador original/HD, visor 3D o imagen sola
export async function EntryMedia({
  appearance: raw,
  entryName,
  start3d = false,
  hideCredit = false,
  hero = false,
}: EntryMediaProps) {
  const t = await getT();
  // Los textos alternativos viajan al comparador, que es de navegador
  const appearance = translateDeep(t, raw);
  const original = appearance.images?.original;
  const hd = appearance.images?.hd;
  const single = hd ?? original;
  const models = appearance.images?.models;
  const poses = appearance.images?.poses ?? [];
  const credits = [
    original,
    hd,
    ...poses.flatMap((p) => [p.original, p.hd]),
  ].filter((image) => image !== undefined);

  if (!single) return null;

  // Las armas de Counter-Strike llevan selector de skin: la ficha se reconoce por su imagen de inventario
  const [, game, weapon, skins] =
    csSkins.find(
      ([id, gameId]) => single.src === `/images/entries/${id}-${gameId}.webp`,
    ) ?? [];

  const knifeGame = single.src.match(KNIFE)?.[1];
  const knives =
    knifeGame &&
    csKnives.map(({ model, name, skins }) => ({
      model,
      name,
      skins: skins[knifeGame],
    }));

  // Las armas de Team Fortress 2 con variantes e inspección
  const tf2 = single.src.match(/\/(tf-[a-z-]+)-team-fortress-2\.webp$/)?.[1];

  const main =
    original && hd ? (
      <ImageCompare
        before={original}
        after={hd}
        beforeLabel={t("Original")}
        afterLabel={t("HD Pack")}
        models={models}
        start3d={start3d}
      />
    ) : models ? (
      <ImageCompare
        before={single}
        beforeLabel={t(entryName)}
        models={models}
        start3d={start3d}
      />
    ) : (
      <Image
        src={single.src}
        alt={t(single.alt)}
        width={single.width}
        height={single.height}
        className={styles["entry-media__image"]}
      />
    );

  return (
    <figure
      className={
        hero
          ? `${styles["entry-media"]} ${styles["entry-media--hero"]}`
          : styles["entry-media"]
      }
    >
      {knives ? (
        <SkinViewer
          weapon={knives[0].model}
          entryName={entryName}
          skins={knives[0].skins}
          knives={knives}
          stickers={[]}
          cs2={knifeGame === "counter-strike-2"}
        >
          {main}
        </SkinViewer>
      ) : skins && weapon ? (
        <SkinViewer
          weapon={weapon}
          entryName={entryName}
          skins={skins}
          stickers={csStickers}
          keychains={game === "counter-strike-2" ? csKeychains : undefined}
          cs2={game === "counter-strike-2"}
        >
          {main}
        </SkinViewer>
      ) : tf2 && tf2 in tf2Weapons ? (
        <Tf2Viewer weapon={tf2Weapons[tf2]} entryName={entryName}>
          {main}
        </Tf2Viewer>
      ) : poses.length === 0 ? (
        main
      ) : (
        <ModelSwitch
          name={t("Pose")}
          labels={[t("Reposo"), ...poses.map((pose) => t(pose.label))]}
          models={[
            <div key="reposo">{main}</div>,
            ...poses.map((pose) =>
              pose.hd ? (
                <ImageCompare
                  key={pose.label}
                  before={pose.original}
                  after={pose.hd}
                  beforeLabel={t("Original")}
                  afterLabel={t("HD Pack")}
                />
              ) : (
                <Image
                  key={pose.label}
                  src={pose.original.src}
                  alt={t(pose.original.alt)}
                  width={pose.original.width}
                  height={pose.original.height}
                  className={styles["entry-media__image"]}
                />
              ),
            ),
          ]}
        />
      )}

      {!hideCredit &&
        credits.map((image) => (
          <figcaption key={image.src} className={styles["entry-media__credit"]}>
            {t("Imagen:")}{" "}
            <a href={image.source.url} className={styles["entry-media__link"]}>
              {t(image.source.title)}
            </a>
            {image.credit && ` · ${t(image.credit)}`}
            {image.license && ` · ${t(image.license)}`}
          </figcaption>
        ))}
    </figure>
  );
}
