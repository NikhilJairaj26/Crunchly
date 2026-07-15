export async function updatePassword(data: {
  currentPassword: string;
  newPassword: string;
}) {
  const response = await fetch(
    "/api/profile/password",
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result =
    await response.json();

  return {
    success: response.ok,
    data: result,
  };
}