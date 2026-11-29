import type { FormRules } from 'naive-ui'
import { validateZod } from '../utils/zodValidator'
import { loginSchema, registerSchema } from '../types/schemas/auth.schema'

export const useFormRules = (type: 'login' | 'register'): FormRules => {
  if (type === 'login') {
    return {
      email: {
        required: true,
        trigger: ['blur', 'input'],
        validator: (_, v) => validateZod(loginSchema.shape.email, v),
      },
      password: {
        required: true,
        trigger: ['blur', 'input'],
        validator: (_, v) => validateZod(loginSchema.shape.password, v),
      },
    }
  }

  return {
    username: {
      required: true,
      trigger: ['blur', 'input'],
      validator: (_, v) => validateZod(registerSchema.shape.username, v),
    },
    displayName: {
      required: true,
      trigger: ['blur', 'input'],
      validator: (_, v) => validateZod(registerSchema.shape.displayName, v),
    },
    email: {
      required: true,
      trigger: ['blur', 'input'],
      validator: (_, v) => validateZod(registerSchema.shape.email, v),
    },
    password: {
      required: true,
      trigger: ['blur', 'input'],
      validator: (_, v) => validateZod(registerSchema.shape.password, v),
    },
  }
}
