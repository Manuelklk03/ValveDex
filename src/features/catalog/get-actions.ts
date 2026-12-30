import { npcActions } from "@/data/npc-actions";
import { tf2Actions } from "@/data/tf2-actions";

// Las animaciones que tiene una ficha vista desde un juego, si las tiene
export function getActions(entryId: string, gameId: string) {
  // Los mercenarios de Team Fortress 2 se convierten con el nombre de su modelo
  if (gameId === "team-fortress-2" && entryId.startsWith("tf-")) {
    const model = entryId.slice(3).replace("demoman", "demo");
    const found = tf2Actions.find(([id]) => id === model);
    return found && { file: `tf2-${model}`, armed: found[1], clips: found[2] };
  }
  // Las secuelas reutilizan las de su primer juego
  const found = npcActions.find(
    ([id, game]) => id === entryId && gameId.startsWith(game),
  );
  return found && { file: entryId, armed: found[2], clips: found[3] };
}
