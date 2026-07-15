export async function updateUsername(
  username: string
) {
  const response = await fetch(
    "/api/profile/username",
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
      }),
    }
  );

  const result =
    await response.json();

  return {
    success: response.ok,
    data: result,
  };
}