export async function updateProfile(data: {
  bio: string;
  avatarUrl: string;

  displayName: string;
  location: string;

  website: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
}) {
  const response = await fetch("/api/profile", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  return {
    success: response.ok,
    data: result,
  };
}