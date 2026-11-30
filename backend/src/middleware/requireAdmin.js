export function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_API_KEY;
  const supplied = req.header("x-admin-api-key");
  if (!expected || supplied !== expected) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Provide a valid x-admin-api-key header."
    });
  }
  next();
}
