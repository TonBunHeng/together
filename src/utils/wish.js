/** Checks a guest's wish. Used by the form and again by api/wish.js, which can't trust the browser. */

export const WISH_LIMITS = { name: 80, message: 1000 };

const text = (value) => (typeof value === "string" ? value.trim() : "");

/** Returns the tidied wish, and the first field that needs correcting (or null). */
export function readWish(input) {
  const wish = {
    name: text(input?.name).replace(/\s+/g, " "),
    message: text(input?.message)
  };

  let invalid = null;
  if (!wish.name || wish.name.length > WISH_LIMITS.name) invalid = "name";
  else if (!wish.message || wish.message.length > WISH_LIMITS.message) invalid = "message";

  return { wish, invalid };
}
