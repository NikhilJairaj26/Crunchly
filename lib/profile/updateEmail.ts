export async function updateEmail(email: string) {
  const response = await fetch(
    "/api/profile/email",
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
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