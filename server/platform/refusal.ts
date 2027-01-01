/** An expected "no", with a reason that is safe to show the visitor. */
export class Refusal extends Error {
  constructor(
    public status: 400 | 401 | 403 | 404 | 409,
    public code: string,
    message: string,
  ) {
    super(message)
  }
}
