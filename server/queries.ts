import {
  TIER_LISTS,
  getListTiers,
  getTierIds,
  getTierListById,
  placementCountError,
} from "../src/lists";
import {
  aggregateByMostVotes,
  aggregatePlacements,
} from "../src/lib/aggregate";
import { isValidTier } from "../src/lib/tiers";
import type { Tier, TierPlacement } from "../src/lib/types";
import { client, migrateDatabase } from "./db";

let migrated = false;

async function ensureMigrated() {
  if (!migrated) {
    await migrateDatabase();
    migrated = true;
  }
}

/** 1-based position of each item inside its tier, in the order submitted. */
function ranksInTier(placements: Array<{ itemId: string; tier: string }>) {
  const counts = new Map<string, number>();
  const ranks = new Map<string, number>();
  for (const placement of placements) {
    const next = (counts.get(placement.tier) ?? 0) + 1;
    counts.set(placement.tier, next);
    ranks.set(placement.itemId, next);
  }
  return ranks;
}

export async function ensureListItemsSeeded(listId: string) {
  await ensureMigrated();

  const list = getTierListById(listId);
  if (!list) {
    throw new Error(`Unknown tier list: ${listId}`);
  }

  for (const item of list.items) {
    await client.execute({
      sql: `INSERT INTO tier_items (list_id, id, name, label, image_url, sort_order)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(list_id, id) DO UPDATE SET
              name = excluded.name,
              label = excluded.label,
              image_url = excluded.image_url,
              sort_order = excluded.sort_order`,
      args: [
        list.id,
        item.id,
        item.name,
        item.label,
        item.imageUrl,
        item.sortOrder,
      ],
    });
  }
}

export async function ensureAllListsSeeded() {
  for (const list of TIER_LISTS) {
    await ensureListItemsSeeded(list.id);
  }
}

export async function getAllPlacements(listId: string): Promise<TierPlacement[]> {
  await ensureListItemsSeeded(listId);
  const list = getTierListById(listId);
  const tierIds = list ? getTierIds(list) : [];

  const result = await client.execute({
    sql: "SELECT submission_id, item_id, tier FROM placements WHERE list_id = ?",
    args: [listId],
  });

  return result.rows
    .map((row) => ({
      submissionId: String(row.submission_id),
      itemId: String(row.item_id),
      tier: String(row.tier),
    }))
    .filter((row) => isValidTier(row.tier, tierIds))
    .map((row) => ({
      submissionId: row.submissionId,
      itemId: row.itemId,
      tier: row.tier as Tier,
    }));
}

export async function getSubmissionCount(listId: string) {
  await ensureListItemsSeeded(listId);
  const result = await client.execute({
    sql: "SELECT COUNT(*) AS count FROM submissions WHERE list_id = ?",
    args: [listId],
  });
  return Number(result.rows[0]?.count ?? 0);
}

export async function listRecentSubmissions(
  listId: string,
  limit?: number,
) {
  await ensureListItemsSeeded(listId);

  const result = await client.execute({
    sql: limit
      ? `SELECT id, display_name, created_at
         FROM submissions
         WHERE list_id = ?
         ORDER BY created_at DESC
         LIMIT ?`
      : `SELECT id, display_name, created_at
         FROM submissions
         WHERE list_id = ?
         ORDER BY created_at DESC`,
    args: limit ? [listId, limit] : [listId],
  });

  return result.rows.map((row) => {
    const createdAt = Number(row.created_at);
    return {
      id: String(row.id),
      displayName:
        row.display_name != null ? String(row.display_name) : null,
      createdAt: new Date(
        createdAt > 1_000_000_000_000 ? createdAt : createdAt * 1000,
      ).toISOString(),
    };
  });
}

export async function getSubmissionById(listId: string, id: string) {
  await ensureListItemsSeeded(listId);
  const list = getTierListById(listId);
  const tierIds = list ? getTierIds(list) : [];

  const submissionResult = await client.execute({
    sql: "SELECT id, list_id, display_name, created_at FROM submissions WHERE id = ? AND list_id = ? LIMIT 1",
    args: [id, listId],
  });

  const submission = submissionResult.rows[0];
  if (!submission) return null;

  const placementsResult = await client.execute({
    // rank_in_tier is the voter's order inside a tier (0 on older submissions,
    // which fall back to the list's own order).
    sql: `SELECT p.item_id, p.tier FROM placements p
          LEFT JOIN tier_items ti ON ti.list_id = p.list_id AND ti.id = p.item_id
          WHERE p.submission_id = ? AND p.list_id = ?
          ORDER BY p.rank_in_tier, ti.sort_order, p.id`,
    args: [id, listId],
  });

  const createdAt = Number(submission.created_at);

  return {
    id: String(submission.id),
    listId: String(submission.list_id),
    displayName:
      submission.display_name != null ? String(submission.display_name) : null,
    createdAt: new Date(
      createdAt > 1_000_000_000_000 ? createdAt : createdAt * 1000,
    ),
    placements: placementsResult.rows
      .map((row) => ({
        itemId: String(row.item_id),
        tier: String(row.tier),
      }))
      .filter((row) => isValidTier(row.tier, tierIds))
      .map((row) => ({
        itemId: row.itemId,
        tier: row.tier as Tier,
      })),
  };
}

export async function getCommunityData(listId: string) {
  const list = getTierListById(listId);
  if (!list) {
    throw new Error(`Unknown tier list: ${listId}`);
  }

  const allPlacements = await getAllPlacements(listId);
  return {
    submissionCount: await getSubmissionCount(listId),
    aggregated:
      list.communityRule === "most-votes"
        ? aggregateByMostVotes(allPlacements, list.items, getListTiers(list))
        : aggregatePlacements(allPlacements, list.items, getTierIds(list)),
  };
}

export async function createSubmission(input: {
  listId: string;
  sessionId: string;
  displayName: string | null;
  placements: Array<{ itemId: string; tier: Tier }>;
}) {
  await ensureListItemsSeeded(input.listId);

  const { nanoid } = await import("nanoid");
  const submissionId = nanoid();
  const createdAt = Date.now();

  await client.execute({
    sql: `INSERT INTO submissions (id, list_id, display_name, session_id, created_at)
          VALUES (?, ?, ?, ?, ?)`,
    args: [
      submissionId,
      input.listId,
      input.displayName,
      input.sessionId,
      createdAt,
    ],
  });

  const ranks = ranksInTier(input.placements);
  for (const placement of input.placements) {
    await client.execute({
      sql: `INSERT INTO placements (submission_id, list_id, item_id, tier, rank_in_tier)
            VALUES (?, ?, ?, ?, ?)`,
      args: [
        submissionId,
        input.listId,
        placement.itemId,
        placement.tier,
        ranks.get(placement.itemId) ?? 0,
      ],
    });
  }

  return { id: submissionId };
}

export async function updateSubmissionPlacements(input: {
  listId: string;
  submissionId: string;
  displayName?: string | null;
  placements: Array<{ itemId: string; tier: Tier }>;
}) {
  await ensureListItemsSeeded(input.listId);

  const list = getTierListById(input.listId);
  if (!list) {
    throw new Error(`Unknown tier list: ${input.listId}`);
  }

  const itemMap = new Map(list.items.map((item) => [item.id, item]));
  const tierIds = getTierIds(list);

  const submissionResult = await client.execute({
    sql: "SELECT id FROM submissions WHERE id = ? AND list_id = ? LIMIT 1",
    args: [input.submissionId, input.listId],
  });

  if (!submissionResult.rows[0]) {
    throw new Error(`Submission not found: ${input.submissionId}`);
  }

  const countError = placementCountError(list, input.placements.length);
  if (countError) {
    throw new Error(`${countError} Got ${input.placements.length} of ${itemMap.size}.`);
  }

  const seen = new Set<string>();
  for (const placement of input.placements) {
    if (!itemMap.has(placement.itemId)) {
      throw new Error(`Invalid item: ${placement.itemId}`);
    }
    if (!isValidTier(placement.tier, tierIds)) {
      throw new Error(`Invalid tier for ${placement.itemId}: ${placement.tier}`);
    }
    if (seen.has(placement.itemId)) {
      throw new Error(`Duplicate item: ${placement.itemId}`);
    }
    seen.add(placement.itemId);
  }

  await client.execute("BEGIN");

  try {
    if (input.displayName !== undefined) {
      await client.execute({
        sql: "UPDATE submissions SET display_name = ? WHERE id = ? AND list_id = ?",
        args: [input.displayName?.trim().slice(0, 40) || null, input.submissionId, input.listId],
      });
    }

    await client.execute({
      sql: "DELETE FROM placements WHERE submission_id = ? AND list_id = ?",
      args: [input.submissionId, input.listId],
    });

    const ranks = ranksInTier(input.placements);
    for (const placement of input.placements) {
      await client.execute({
        sql: `INSERT INTO placements (submission_id, list_id, item_id, tier, rank_in_tier)
              VALUES (?, ?, ?, ?, ?)`,
        args: [
          input.submissionId,
          input.listId,
          placement.itemId,
          placement.tier,
          ranks.get(placement.itemId) ?? 0,
        ],
      });
    }

    await client.execute("COMMIT");
  } catch (error) {
    await client.execute("ROLLBACK");
    throw error;
  }

  return getSubmissionById(input.listId, input.submissionId);
}

export async function deleteSubmission(listId: string, submissionId: string) {
  await ensureListItemsSeeded(listId);

  await client.execute("BEGIN");

  try {
    await client.execute({
      sql: "DELETE FROM placements WHERE submission_id = ? AND list_id = ?",
      args: [submissionId, listId],
    });

    const result = await client.execute({
      sql: "DELETE FROM submissions WHERE id = ? AND list_id = ?",
      args: [submissionId, listId],
    });

    await client.execute("COMMIT");
    return result.rowsAffected > 0;
  } catch (error) {
    await client.execute("ROLLBACK");
    throw error;
  }
}
