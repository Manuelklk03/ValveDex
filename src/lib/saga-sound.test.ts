import { describe, expect, it } from "vitest";
import { gameTracks, sagaNames, valveTracks } from "@/data/saga-music";
import { games } from "@/data/games";
import { universes } from "@/data/universes";
import {
  musicKeyFromPath,
  shuffle,
  tracksFor,
  sameUniverse,
} from "./saga-sound";

describe("saga sound", () => {
  it("every track list belongs to a real game and has YouTube ids", () => {
    const keys = games.map((game) => {
      const universe = universes.find((u) => u.id === game.universeId)!;
      return `${universe.slug}/${game.slug}`;
    });
    for (const [key, tracks] of Object.entries(gameTracks)) {
      expect(keys).toContain(key);
      for (const track of tracks)
        expect("id" in track ? track.id : track.clip).toMatch(
          /^([\w-]{11}|\/audio\/sagas\/[\w-]+\.mp3)$/,
        );
    }
    for (const saga of Object.keys(sagaNames)) {
      expect(tracksFor(saga).length).toBeGreaterThan(0);
    }
    expect(valveTracks.length).toBeGreaterThan(0);
  });

  it("reads the music of an address", () => {
    expect(musicKeyFromPath("/")).toBe("valve");
    expect(musicKeyFromPath("/en/valve/steam")).toBe("valve");
    expect(musicKeyFromPath("/universos/portal")).toBe("portal");
    expect(musicKeyFromPath("/en/universos/half-life/decay/armas")).toBe(
      "half-life/decay",
    );
    expect(musicKeyFromPath("/fichas/palanca")).toBeNull();
  });

  it("uses the universe for a game without music and shuffles without loss", () => {
    expect(tracksFor("half-life/decay").length).toBeGreaterThan(0);
    expect(shuffle([1, 2, 3], () => 0).sort()).toEqual([1, 2, 3]);
  });

  it("keeps the song inside a universe", () => {
    expect(sameUniverse("half-life", "half-life/alyx")).toBe(true);
    expect(sameUniverse("half-life/decay", "portal")).toBe(false);
  });
});
