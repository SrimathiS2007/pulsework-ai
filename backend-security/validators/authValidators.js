const { z } = require("zod");

const strongPassword = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(64, "Password must be at most 64 characters")
  .regex(/[A-Z]/, "Password needs an uppercase letter")
  .regex(/[a-z]/, "Password needs a lowercase letter")
  .regex(/[0-9]/, "Password needs a number")
  .regex(/[^A-Za-z0-9]/, "Password needs a special character");

const email = z.string().trim().email("Enter a valid email");

exports.registerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(50),
  email,
  password: strongPassword,
});

exports.loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

exports.forgotSchema = z.object({ email });

exports.resetSchema = z.object({ password: strongPassword });

exports.updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: strongPassword,
});

exports.roleSchema = z.object({ role: z.enum(["user", "admin"]) });
