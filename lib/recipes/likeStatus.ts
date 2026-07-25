type LikeRecord = { userId: number };
type SaveRecord = { userId: number };

export function isLikedByUser(
  likes: LikeRecord[],
  currentUserId?: string
): boolean {
  if (!currentUserId) return false;

  const id = Number(currentUserId);

  return likes.some((like) => like.userId === id);
}

export function isSavedByUser(
  savedBy: SaveRecord[],
  currentUserId?: string
): boolean {
  if (!currentUserId) return false;

  const id = Number(currentUserId);

  return savedBy.some((save) => save.userId === id);
}
