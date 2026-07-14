export async function request(url, options = {}) {
  const settings = {
    credentials: "include",
    ...options
  };

  if (options.body) {
    settings.headers = {
      "Content-Type": "application/json",
      ...options.headers
    };
  }

  const response = await fetch(url, settings);

  const data = await response
    .json()
    .catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || "Something went wrong."
    );
  }

  return data;
}
