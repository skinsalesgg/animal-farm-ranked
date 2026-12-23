import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { useEffect, useRef, useState } from "react";

import { hasPlacements, type RankProgress } from "../lib/progress";
import { placementCountError } from "../lists";
import { hasWordLabels } from "../lib/tiers";
import type { TierBoardState } from "../lib/types";
import { useTierListContext } from "../hooks/useTierListContext";

import { ExportImageButton } from "./ExportImageButton";
import { SortableTierItemCard } from "./SortableTierItemCard";
import { TierDragPreview } from "./TierItemCard";
import { TierRow } from "./TierRow";

type TierBoardProps = {
  initialState: TierBoardState;
  initialDisplayName?: string;
  submitLabel?: string;
  showHoneypot?: boolean;
  onSubmit: (
    state: TierBoardState,
    displayName: string,
    honeypot: string,
  ) => Promise<void>;
  /** Called after every change, to keep unfinished work. */
  onProgress?: (progress: RankProgress) => void;
  /** Shows a "Start over" button; gets the name typed so far. */
  onReset?: (displayName: string) => void;
};

/** Containers are the board's keys: each tier id plus "unranked". */
function isContainerId(board: TierBoardState, id: string) {
  return Object.hasOwn(board, id);
}

const collisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) return pointerCollisions;
  return rectIntersection(args);
};

function findContainerInState(
  board: TierBoardState,
  id: string,
): string | null {
  if (isContainerId(board, id)) return id;
  for (const [containerId, ids] of Object.entries(board)) {
    if (ids.includes(id)) return containerId;
  }
  return null;
}

export function TierBoard({
  initialState,
  initialDisplayName = "",
  submitLabel = "Submit tier list",
  showHoneypot = true,
  onSubmit,
  onProgress,
  onReset,
}: TierBoardProps) {
  const { list, itemMap, tiers } = useTierListContext();
  const [state, setState] = useState<TierBoardState>(initialState);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onProgressRef = useRef(onProgress);
  useEffect(() => {
    onProgressRef.current = onProgress;
  });
  useEffect(() => {
    onProgressRef.current?.({ state, displayName });
  }, [state, displayName]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
  );

  const placedCount = list.items.length - state.unranked.length;
  const placementError = placementCountError(list, placedCount);
  const canSubmit = placementError === null;
  const activeItem = activeId ? itemMap.get(activeId) : undefined;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeItemId = String(active.id);
    const overId = String(over.id);

    setState((current) => {
      const activeContainer = findContainerInState(current, activeItemId);
      const overContainer = findContainerInState(current, overId);

      if (
        !activeContainer ||
        !overContainer ||
        activeContainer === overContainer
      ) {
        return current;
      }

      // Copy every container: tiers differ per list (not always S–F).
      const next = Object.fromEntries(
        Object.entries(current).map(([container, ids]) => [container, [...ids]]),
      ) as TierBoardState;

      next[activeContainer] = next[activeContainer].filter(
        (id) => id !== activeItemId,
      );

      // Drop next to the item under the pointer, or at the end of an empty spot.
      const overIndex = next[overContainer].indexOf(overId);
      if (overIndex === -1) {
        next[overContainer].push(activeItemId);
      } else {
        next[overContainer].splice(overIndex, 0, activeItemId);
      }

      return next;
    });
  }

  function handleDragCancel() {
    setActiveId(null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeItemId = String(active.id);
    const overId = String(over.id);
    if (activeItemId === overId) return;

    // Reorder inside a tier. Order is only for looks: scores use the tier alone.
    setState((current) => {
      const container = findContainerInState(current, activeItemId);
      if (!container || findContainerInState(current, overId) !== container) {
        return current;
      }
      const items = current[container];
      const from = items.indexOf(activeItemId);
      const to = isContainerId(current, overId)
        ? items.length - 1
        : items.indexOf(overId);
      if (from === -1 || to === -1 || from === to) return current;
      return { ...current, [container]: arrayMove(items, from, to) };
    });
  }

  async function handleSubmit() {
    if (!canSubmit) {
      setError(placementError);
      return;
    }

    if (!displayName.trim()) {
      setError("Enter your name before submitting.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(state, displayName, honeypot);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to submit ranking.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div
        className={`tier-rank-layout${list.labeledImages ? " tier-rank-layout--labeled-images" : ""}${list.wideImages ? " tier-rank-layout--wide-images" : ""}`}
      >
        <div className="tier-board">
          {tiers.map((tier, index) => (
            <TierRow
              key={tier.id}
              tier={tier}
              index={index}
              wordLabels={hasWordLabels(tiers)}
              itemIds={state[tier.id] ?? []}
              itemMap={itemMap}
            />
          ))}
        </div>

        <aside className="tier-rank-sidebar">
          <UnrankedPool
            itemIds={state.unranked}
            itemMap={itemMap}
            copy={list.unrankedCopy(state.unranked.length, list.items.length)}
            imageOnly={list.labeledImages}
          />

          <div className="tier-submit-panel">
            {showHoneypot ? (
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(event) => setHoneypot(event.target.value)}
                className="tier-honeypot"
              />
            ) : null}

            {error ? <p className="tier-error">{error}</p> : null}

            <label className="tier-name-field">
              <span className="tier-name-label">
                Your name
                <span className="tier-required" aria-hidden="true">
                  *
                </span>
              </span>
              <input
                type="text"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="e.g. goodvibes"
                maxLength={40}
                required
                className="tier-name-input"
                autoComplete="name"
              />
            </label>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit || submitting || !displayName.trim()}
              className="tier-btn tier-btn-primary"
            >
              {submitting ? "Saving..." : submitLabel}
            </button>

            {hasPlacements(state) ? (
              <ExportImageButton tiers={state} name={displayName} />
            ) : null}

            {onReset && hasPlacements(state) ? (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Clear every tier and start over?")) {
                    onReset(displayName);
                  }
                }}
                disabled={submitting}
                className="tier-btn tier-btn-ghost"
              >
                Start over
              </button>
            ) : null}
          </div>
        </aside>
      </div>

      <DragOverlay
        dropAnimation={null}
        className={`tier-drag-overlay${list.labeledImages ? " tier-drag-overlay--labeled-images" : ""}${list.wideImages ? " tier-drag-overlay--wide-images" : ""}`}
      >
        {activeItem ? <TierDragPreview item={activeItem} /> : null}
      </DragOverlay>
    </DndContext>
  );
}

function UnrankedPool({
  itemIds,
  itemMap,
  copy,
  imageOnly = false,
}: {
  itemIds: string[];
  itemMap: Map<string, import("../lib/types").TierItem>;
  copy: string;
  imageOnly?: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "unranked" });

  return (
    <div className={`tier-unranked-panel${isOver ? " is-over" : ""}`}>
      <div className="tier-unranked-header">
        <h2 className="tier-unranked-title">Unranked</h2>
        <p className="tier-unranked-copy">{copy}</p>
      </div>
      <SortableContext items={itemIds} strategy={rectSortingStrategy}>
        <div ref={setNodeRef} className="tier-unranked-grid">
          {itemIds.map((itemId) => (
            <SortableTierItemCard
              key={itemId}
              itemId={itemId}
              itemMap={itemMap}
              imageOnly={imageOnly}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
