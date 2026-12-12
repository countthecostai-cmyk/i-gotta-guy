// Server-only modules (admin client, payments) are never part of the app.
export function createAdminClient(): never {
  throw new Error("Not available in the app.");
}
export default {};
