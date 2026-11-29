import Cookies from "js-cookie";

const authHeaders = (): Record<string, string> => {
  const accessToken = Cookies.get("accessToken");
  return accessToken ? { authorization: `Bearer ${accessToken}` } : {};
};

const parseError = async (res: Response) => {
  try {
    const body = await res.json();
    return body?.message || "Request failed";
  } catch {
    return "Request failed";
  }
};

export const downloadFile = async (path: string, filename: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
    method: "GET",
    headers: authHeaders(),
    credentials: "include",
  });

  if (!res.ok) throw new Error(await parseError(res));

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

export const uploadFile = async <TResult = unknown>(
  path: string,
  file: File,
  extraFields?: Record<string, string>,
): Promise<TResult> => {
  const formData = new FormData();
  formData.append("file", file);
  Object.entries(extraFields ?? {}).forEach(([key, value]) => {
    formData.append(key, value);
  });

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
    method: "POST",
    headers: authHeaders(),
    credentials: "include",
    body: formData,
  });

  if (!res.ok) throw new Error(await parseError(res));

  return res.json();
};
