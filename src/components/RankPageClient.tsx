import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { tierStateToSubmissionPayload } from "../lib/aggregate";
import {
  clearRankProgress,
  loadRankProgress,
  saveRankProgress,
  type RankProgress,
} from "../lib/progress";
import { createInitialTierState } from "../lists";
import type { TierBoardState } from "../lib/types";
import { rankingsApi } from "../api/rankings";
import { useTierListContext } from "../hooks/useTierListContext";

import { TierBoard } from "./TierBoard";

export function RankPageClient() {
  const { list, tierIds } = useTierListContext();
  const navigate = useNavigate();
  const [initial, setInitial] = useState<RankProgress>(
    () =>
      loadRankProgress(list) ?? {
        state: createInitialTierState(list),
        displayName: "",
      },
  );
  // Bumped by "Start over" to remount the board with the fresh state.
  const [boardKey, setBoardKey] = useState(0);

  async function handleSubmit(
    state: TierBoardState,
    displayName: string,
    honeypot: string,
  ) {
    const result = await rankingsApi.createSubmission(list.id, {
      displayName: displayName.trim(),
      website: honeypot,
      placements: tierStateToSubmissionPayload(state, tierIds),
    });
    clearRankProgress(list.id);
    navigate(`/${list.slug}/r/${result.id}`);
  }

  function handleReset(displayName: string) {
    const fresh = { state: createInitialTierState(list), displayName };
    saveRankProgress(list.id, fresh);
    setInitial(fresh);
    setBoardKey((key) => key + 1);
  }

  return (
    <TierBoard
      key={boardKey}
      initialState={initial.state}
      initialDisplayName={initial.displayName}
      onSubmit={handleSubmit}
      onProgress={(progress) => saveRankProgress(list.id, progress)}
      onReset={handleReset}
    />
  );
}
