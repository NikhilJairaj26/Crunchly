export async function uploadAvatar(
  file: File
) {
  const formData = new FormData();

  formData.append(
    "file",
    file
  );

  const response =
    await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

  const data =
    await response.json();

  return {
    success: response.ok,
    data,
  };
}