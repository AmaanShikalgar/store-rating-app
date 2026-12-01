const { z } = require("zod");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(16, "Password must be at most 16 characters.")
  .regex(/[A-Z]/, "Password needs an uppercase letter.")
  .regex(/[^A-Za-z0-9]/, "Password needs a special character.");

const registrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(20, "Name must be at least 20 characters.")
    .max(60, "Name must be at most 60 characters."),

  email: z.string().trim().email("Enter a valid email address."),

  address: z
    .string()
    .trim()
    .min(1, "Address is required.")
    .max(400, "Address must be at most 400 characters."),

  password: passwordSchema,
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

const adminUserSchema = registrationSchema.extend({
  role: z.enum(["USER", "ADMIN", "OWNER"]),
});

const storeSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email("Enter a valid store email."),
  address: z.string().trim().min(1).max(400),
  ownerId: z.coerce.number().int().positive(),
});

const ratingSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: passwordSchema,
});

module.exports = {
  registrationSchema,
  loginSchema,
  adminUserSchema,
  storeSchema,
  ratingSchema,
  changePasswordSchema,
};