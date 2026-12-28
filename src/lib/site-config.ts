const configuredBasePath = process.env.NEXT_PUBLIC_BASE_PATH;

export const basePath =
  configuredBasePath === undefined
    ? process.env.NODE_ENV === "production"
      ? "/playroom"
      : ""
    : configuredBasePath.replace(/\/$/, "");

export function withBasePath(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${basePath}${normalizedPath}`;
}
