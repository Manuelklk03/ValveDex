import { cs2Actions } from "@/data/cs2-actions";
import {
  armedActions,
  goldsrcActions,
  sceneActions,
} from "@/data/goldsrc-actions";
import { npcActions } from "@/data/npc-actions";
import { tf2Actions } from "@/data/tf2-actions";

// Juegos de Half-Life que usan los modelos originales
const goldsrcGames = new Set([
  "half-life",
  "half-life-opposing-force",
  "half-life-blue-shift",
  "half-life-decay",
]);

// Su modelo es el de Blue Shift: en Opposing Force solo se les menciona y Decay tiene los suyos
const onlyIn: Record<string, string> = {
  rosenberg: "half-life-blue-shift",
  simmons: "half-life-blue-shift",
  "walter-bennet": "half-life-blue-shift",
};

// Las animaciones que tiene una ficha vista desde un juego, si las tiene
export function getActions(entryId: string, gameId: string) {
  // Los mercenarios de Team Fortress 2 se convierten con el nombre de su modelo
  if (gameId === "team-fortress-2" && entryId.startsWith("tf-")) {
    const model = entryId.slice(3).replace("demoman", "demo");
    const found = tf2Actions.find(([id]) => id === model);
    // Los robots y monstruos de Mann vs. Machine no son clases: siguen por la lista general
    if (found)
      return { file: `tf2-${model}`, armed: found[1], clips: found[2] };
  }
  const scene = sceneActions.find(
    ([id, game]) => id === entryId && game === gameId,
  );
  if (scene) return { file: scene[2], armed: false, clips: scene[3] };
  const held = armedActions.find(
    ([id, game]) => id === entryId && game === gameId,
  );
  if (held)
    return { file: held[2], armed: true, clips: ["idle", "run", "attack"] };
  if (goldsrcGames.has(gameId) && (onlyIn[entryId] ?? gameId) === gameId) {
    const found = goldsrcActions.find(([id]) => id === entryId);
    if (found) return { file: entryId, armed: false, clips: found[1] };
  }
  // Las secuelas reutilizan las de su primer juego
  const own = [...npcActions, ...cs2Actions].filter(([id]) => id === entryId);
  // El juego exacto manda sobre la secuela: cada Portal tiene su Chell
  const found =
    own.find(([, game]) => gameId === game) ??
    own.find(([, game]) => gameId.startsWith(game));
  return (
    found && { file: found[4] ?? entryId, armed: found[2], clips: found[3] }
  );
}
