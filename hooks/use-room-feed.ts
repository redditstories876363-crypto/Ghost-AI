"use client";

import { useCreateFeed, useFeeds } from "@liveblocks/react";
import { useEffect, useRef, useState } from "react";

/**
 * Makes sure the room has its durable `feedId` feed. Feeds live on the room
 * server, so one feed serves every participant. Returns `false` until the
 * feed is known to exist, which keeps subscriptions from running against a
 * missing feed.
 *
 * `metadata` must be a stable module-level constant so the creation effect
 * does not re-run on every render.
 */
export function useRoomFeedReady(
  feedId: string,
  metadata: Record<string, string | string[]>
): boolean {
  const createFeed = useCreateFeed();
  const feedsResult = useFeeds({ limit: 50 });
  const [hasCreatedFeed, setHasCreatedFeed] = useState(false);
  const hasRequestedRef = useRef(false);

  const feeds = "feeds" in feedsResult ? feedsResult.feeds : undefined;
  const hasFeed = feeds?.some((feed) => feed.feedId === feedId) ?? false;

  useEffect(() => {
    if (
      hasFeed ||
      hasCreatedFeed ||
      feedsResult.isLoading ||
      hasRequestedRef.current
    ) {
      return;
    }

    hasRequestedRef.current = true;

    // Another participant may create the feed first; `FEED_ALREADY_EXISTS` is
    // harmless because the subscription reads whatever is on the server.
    void createFeed(feedId, { metadata }).then(
      () => setHasCreatedFeed(true),
      () => setHasCreatedFeed(true)
    );
  }, [
    createFeed,
    feedId,
    feedsResult.isLoading,
    hasCreatedFeed,
    hasFeed,
    metadata,
  ]);

  return hasFeed || hasCreatedFeed;
}
