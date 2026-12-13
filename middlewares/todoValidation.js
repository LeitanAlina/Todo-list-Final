const { body, validationResult } = require("express-validator");

const validateTodo = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Название задачи обязательно")
    .isLength({ min: 3, max: 50 })
    .withMessage("Название должно содержать от 3 до 50 символов"),

  body("description")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 200 })
    .withMessage("Описание не должно превышать 200 символов"),

  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      req.validationErrors = errors.array();
    }

    next();
  },
];

module.exports = validateTodo;
