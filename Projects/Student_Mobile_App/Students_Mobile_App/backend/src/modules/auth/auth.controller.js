const authService = require("./auth.service");
const {
  registerSchema,
  loginSchema,
} = require("./auth.validation");

// ========================================
// REGISTER
// ========================================

const register = async (req, res) => {
  try {
    const validatedData = registerSchema.parse(req.body);

    const result = await authService.register(validatedData);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: result,
    });
  } catch (error) {
    console.error("Register error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// LOGIN
// ========================================

const login = async (req, res) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const result = await authService.login(validatedData);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

// ========================================
// CURRENT USER
// ========================================

const me = async (req, res) => {
  try {
    const user = await authService.getCurrentUser(
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  register,
  login,
  me,
};