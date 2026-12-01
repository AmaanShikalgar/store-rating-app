export function validateUser({ name, email, address, password }) {
  const errors = {};

  if (name.trim().length < 20 || name.trim().length > 60) {
    errors.name = "Name must be 20 to 60 characters.";
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!address.trim()) {
    errors.address = "Address is required.";
  } else if (address.length > 400) {
    errors.address = "Address must be at most 400 characters.";
  }
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  return errors;
}

export function validatePassword(password) {
  if (password.length < 8 || password.length > 16) {
    return "Password must be 8 to 16 characters.";
  }
  if (!/[A-Z]/.test(password)) return "Password needs an uppercase letter.";
  if (!/[^A-Za-z0-9]/.test(password)) return "Password needs a special character.";
  return "";
}
